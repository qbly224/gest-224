import "server-only";
import { prisma } from "@/lib/prisma";
import { formatMoisAnnee } from "@/lib/format";
import type { Locale } from "@/i18n/config";

export type MoisDepense = { mois: string; label: string; montant: number };

export type SuggestionBudget = {
  categorie: string;
  budgetSuggere: number;
  depenseMoisCourant: number;
  fraction: number; // depenseMoisCourant / budgetSuggere, peut dépasser 1
  // true si l'utilisateur a déjà validé ce montant comme budget du mois
  // (bouton "Valider ce budget" - cf. lib/actions/budget-personnel.ts) ;
  // false si c'est encore une simple moyenne calculée, pas confirmée.
  valide: boolean;
};

export type AgregatsFinancesPersonnelles = {
  mois: MoisDepense[];
  totalMoisCourant: number;
  totalMoisPrecedent: number;
  parCategorie: { categorie: string; montant: number }[];
  suggestionsBudget: SuggestionBudget[];
};

function cleMois(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

/**
 * Équivalent de calculerSoldeEtVueMensuelle (cf. lib/comptabilite/agregats.ts)
 * mais pour un espace Particulier : pas de notion de "recettes" (aucun
 * document commercial, donc aucune ligne Recette) - uniquement les dépenses
 * personnelles, par mois et par catégorie.
 *
 * `suggestionsBudget` : un budget mensuel "suggéré" par catégorie, calculé
 * comme la moyenne des mois précédents complets de la fenêtre (règle simple,
 * pas de modèle prédictif) - comparé à la dépense déjà enregistrée ce mois-ci
 * pour prévenir avant un dépassement plutôt qu'après.
 */
export async function calculerAgregatsFinancesPersonnelles(
  tenantId: string,
  nbMois = 6,
  locale: Locale = "fr"
): Promise<AgregatsFinancesPersonnelles> {
  const debut = new Date();
  debut.setDate(1);
  debut.setHours(0, 0, 0, 0);
  debut.setMonth(debut.getMonth() - (nbMois - 1));

  const [depenses, budgetsValides] = await Promise.all([
    prisma.depense.findMany({
      where: { tenantId, date: { gte: debut } },
      select: { montant: true, date: true, categorie: true },
    }),
    prisma.budgetPersonnelLigne.findMany({
      where: { tenantId },
      select: { categorie: true, montant: true },
    }),
  ]);
  const budgetsValidesMap = new Map(budgetsValides.map((b) => [b.categorie, Number(b.montant)]));

  const parMoisMap = new Map<string, number>();
  const moisListe: MoisDepense[] = [];
  for (let i = 0; i < nbMois; i++) {
    const d = new Date(debut);
    d.setMonth(d.getMonth() + i);
    const cle = cleMois(d);
    parMoisMap.set(cle, 0);
    moisListe.push({ mois: cle, label: formatMoisAnnee(d, locale), montant: 0 });
  }

  const parCategorieMap = new Map<string, number>();
  // mois -> catégorie -> montant, pour dériver une moyenne mensuelle par
  // catégorie sans refaire une requête séparée.
  const parMoisCategorieMap = new Map<string, Map<string, number>>();
  for (const d of depenses) {
    const cle = cleMois(d.date);
    const categorie = d.categorie || "Non catégorisé";
    if (parMoisMap.has(cle)) {
      parMoisMap.set(cle, (parMoisMap.get(cle) ?? 0) + Number(d.montant));
      const parCategorieDuMois = parMoisCategorieMap.get(cle) ?? new Map<string, number>();
      parCategorieDuMois.set(categorie, (parCategorieDuMois.get(categorie) ?? 0) + Number(d.montant));
      parMoisCategorieMap.set(cle, parCategorieDuMois);
    }
    parCategorieMap.set(categorie, (parCategorieMap.get(categorie) ?? 0) + Number(d.montant));
  }

  for (const m of moisListe) {
    m.montant = parMoisMap.get(m.mois) ?? 0;
  }

  const maintenant = new Date();
  const cleMoisCourant = cleMois(maintenant);
  const moisPrecedentDate = new Date(maintenant);
  moisPrecedentDate.setMonth(moisPrecedentDate.getMonth() - 1);
  const cleMoisPrecedent = cleMois(moisPrecedentDate);

  const moisPrecedentsComplets = moisListe.filter((m) => m.mois !== cleMoisCourant);
  const parCategorieMoisCourant = parMoisCategorieMap.get(cleMoisCourant) ?? new Map<string, number>();

  const suggestionsBudget: SuggestionBudget[] = [];
  const categoriesAvecBudgetValide = new Set<string>();

  // Catégories déjà validées par l'utilisateur : toujours affichées, avec
  // le montant qu'il a choisi plutôt que la moyenne calculée.
  for (const [categorie, budgetValide] of budgetsValidesMap) {
    const depenseMoisCourant = parCategorieMoisCourant.get(categorie) ?? 0;
    suggestionsBudget.push({
      categorie,
      budgetSuggere: budgetValide,
      depenseMoisCourant,
      fraction: depenseMoisCourant / budgetValide,
      valide: true,
    });
    categoriesAvecBudgetValide.add(categorie);
  }

  if (moisPrecedentsComplets.length >= 2) {
    const categories = [...parCategorieMap.keys()].filter((c) => !categoriesAvecBudgetValide.has(c));
    for (const categorie of categories) {
      const total = moisPrecedentsComplets.reduce(
        (somme, m) => somme + (parMoisCategorieMap.get(m.mois)?.get(categorie) ?? 0),
        0
      );
      const budgetSuggere = total / moisPrecedentsComplets.length;
      if (budgetSuggere <= 0) continue;
      const depenseMoisCourant = parCategorieMoisCourant.get(categorie) ?? 0;
      suggestionsBudget.push({
        categorie,
        budgetSuggere,
        depenseMoisCourant,
        fraction: depenseMoisCourant / budgetSuggere,
        valide: false,
      });
    }
  }
  suggestionsBudget.sort((a, b) => b.fraction - a.fraction);

  return {
    mois: moisListe,
    totalMoisCourant: parMoisMap.get(cleMoisCourant) ?? 0,
    totalMoisPrecedent: parMoisMap.get(cleMoisPrecedent) ?? 0,
    parCategorie: [...parCategorieMap.entries()]
      .map(([categorie, montant]) => ({ categorie, montant }))
      .sort((a, b) => b.montant - a.montant)
      .slice(0, 6),
    suggestionsBudget: suggestionsBudget.slice(0, 4),
  };
}
