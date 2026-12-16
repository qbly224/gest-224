import "server-only";
import { prisma } from "@/lib/prisma";

const MAX_ECARTS = 4;
// Seuils volontairement prudents pour rester "non envahissant" (référentiel,
// règle 1) : on ne signale que des écarts déjà nets, pas la moindre variation.
const SEUIL_DEPASSEMENT_DEPENSE = 1; // dépense déjà >= 100% du prévu
const SEUIL_FRACTION_ANNEE_POUR_RECETTE = 0.75; // à partir des 3/4 de l'année
const SEUIL_RETARD_RECETTE = 0.5; // recette encore < 50% du prévu

export type EcartBudgetAssociation = {
  categorie: string;
  type: "recette" | "depense";
  montantPrevu: number;
  montantRealise: number;
  fraction: number; // montantRealise / montantPrevu
};

export type SuggestionsTresorerieAssociation = {
  ecartsBudget: EcartBudgetAssociation[];
};

/**
 * Compare le budget prévisionnel de l'année en cours (`LigneBudget`) au
 * réalisé déjà enregistré, catégorie par catégorie - même principe que la
 * suggestion de budget des Finances personnelles
 * (lib/comptabilite/agregats-personnels.ts), appliqué ici au budget
 * prévisionnel association plutôt qu'à une moyenne glissante.
 *
 * Le réalisé n'est calculable finement que pour les dépenses (`Depense.categorie`
 * est un champ structuré) : une ligne de budget "dépense" est donc toujours
 * comparée à la somme des dépenses de même catégorie sur l'année. Les
 * recettes (cotisations, dons) n'ont pas de catégorie structurée - seules les
 * lignes de recette dont le nom contient "cotisation" ou "don" sont donc
 * rapprochées des cotisations encaissées / dons de l'année ; les autres
 * lignes de recette (ex. "subventions") n'ont pas de donnée fiable en base et
 * sont ignorées plutôt que de produire un faux signal.
 */
export async function calculerSuggestionsTresorerieAssociation(
  tenantId: string
): Promise<SuggestionsTresorerieAssociation> {
  const maintenant = new Date();
  const annee = maintenant.getFullYear();
  const debutAnnee = new Date(Date.UTC(annee, 0, 1));
  const finAnnee = new Date(Date.UTC(annee + 1, 0, 1));
  const fractionAnneeEcoulee =
    (maintenant.getTime() - debutAnnee.getTime()) / (finAnnee.getTime() - debutAnnee.getTime());

  const [lignesBudget, depenses, cotisationsAnnee, donsAnnee] = await Promise.all([
    prisma.ligneBudget.findMany({ where: { tenantId, annee } }),
    prisma.depense.findMany({
      where: { tenantId, date: { gte: debutAnnee, lt: finAnnee } },
      select: { montant: true, categorie: true },
    }),
    prisma.cotisation.aggregate({
      where: { tenantId, periode: { contains: String(annee) }, datePaiement: { not: null } },
      _sum: { montant: true },
    }),
    prisma.don.aggregate({
      where: { tenantId, date: { gte: debutAnnee, lt: finAnnee } },
      _sum: { montant: true },
    }),
  ]);

  if (lignesBudget.length === 0) return { ecartsBudget: [] };

  const depensesParCategorie = new Map<string, number>();
  for (const d of depenses) {
    const categorie = d.categorie || "Non catégorisé";
    depensesParCategorie.set(categorie, (depensesParCategorie.get(categorie) ?? 0) + Number(d.montant));
  }
  const totalCotisations = Number(cotisationsAnnee._sum.montant ?? 0);
  const totalDons = Number(donsAnnee._sum.montant ?? 0);

  const ecarts: EcartBudgetAssociation[] = [];

  for (const ligne of lignesBudget) {
    const montantPrevu = Number(ligne.montantPrevu);
    if (montantPrevu <= 0) continue;
    const categorieNormalisee = ligne.categorie.toLowerCase();

    if (ligne.type === "depense") {
      const montantRealise = depensesParCategorie.get(ligne.categorie) ?? 0;
      const fraction = montantRealise / montantPrevu;
      if (fraction >= SEUIL_DEPASSEMENT_DEPENSE) {
        ecarts.push({ categorie: ligne.categorie, type: "depense", montantPrevu, montantRealise, fraction });
      }
      continue;
    }

    // Recette : seules les lignes identifiables reçoivent un réalisé fiable.
    let montantRealise: number | null = null;
    if (categorieNormalisee.includes("cotisation")) montantRealise = totalCotisations;
    else if (categorieNormalisee.includes("don")) montantRealise = totalDons;
    if (montantRealise === null) continue;

    const fraction = montantRealise / montantPrevu;
    if (fractionAnneeEcoulee >= SEUIL_FRACTION_ANNEE_POUR_RECETTE && fraction < SEUIL_RETARD_RECETTE) {
      ecarts.push({ categorie: ligne.categorie, type: "recette", montantPrevu, montantRealise, fraction });
    }
  }

  ecarts.sort((a, b) => {
    // Dépassements de dépense d'abord (le plus net d'entre eux en tête),
    // puis les retards de recette (le plus net en tête).
    if (a.type !== b.type) return a.type === "depense" ? -1 : 1;
    return a.type === "depense" ? b.fraction - a.fraction : a.fraction - b.fraction;
  });

  return { ecartsBudget: ecarts.slice(0, MAX_ECARTS) };
}
