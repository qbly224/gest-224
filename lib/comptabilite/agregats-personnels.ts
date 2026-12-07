import "server-only";
import { prisma } from "@/lib/prisma";
import { formatMoisAnnee } from "@/lib/format";
import type { Locale } from "@/i18n/config";

export type MoisDepense = { mois: string; label: string; montant: number };

export type AgregatsFinancesPersonnelles = {
  mois: MoisDepense[];
  totalMoisCourant: number;
  totalMoisPrecedent: number;
  parCategorie: { categorie: string; montant: number }[];
};

/**
 * Équivalent de calculerSoldeEtVueMensuelle (cf. lib/comptabilite/agregats.ts)
 * mais pour un espace Particulier : pas de notion de "recettes" (aucun
 * document commercial, donc aucune ligne Recette) - uniquement les dépenses
 * personnelles, par mois et par catégorie.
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

  const depenses = await prisma.depense.findMany({
    where: { tenantId, date: { gte: debut } },
    select: { montant: true, date: true, categorie: true },
  });

  const parMoisMap = new Map<string, number>();
  const moisListe: MoisDepense[] = [];
  for (let i = 0; i < nbMois; i++) {
    const d = new Date(debut);
    d.setMonth(d.getMonth() + i);
    const cle = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    parMoisMap.set(cle, 0);
    moisListe.push({ mois: cle, label: formatMoisAnnee(d, locale), montant: 0 });
  }

  const parCategorieMap = new Map<string, number>();
  for (const d of depenses) {
    const cle = `${d.date.getFullYear()}-${String(d.date.getMonth() + 1).padStart(2, "0")}`;
    if (parMoisMap.has(cle)) {
      parMoisMap.set(cle, (parMoisMap.get(cle) ?? 0) + Number(d.montant));
    }
    const categorie = d.categorie || "Non catégorisé";
    parCategorieMap.set(categorie, (parCategorieMap.get(categorie) ?? 0) + Number(d.montant));
  }

  for (const m of moisListe) {
    m.montant = parMoisMap.get(m.mois) ?? 0;
  }

  const maintenant = new Date();
  const cleMoisCourant = `${maintenant.getFullYear()}-${String(maintenant.getMonth() + 1).padStart(2, "0")}`;
  const moisPrecedentDate = new Date(maintenant);
  moisPrecedentDate.setMonth(moisPrecedentDate.getMonth() - 1);
  const cleMoisPrecedent = `${moisPrecedentDate.getFullYear()}-${String(moisPrecedentDate.getMonth() + 1).padStart(2, "0")}`;

  return {
    mois: moisListe,
    totalMoisCourant: parMoisMap.get(cleMoisCourant) ?? 0,
    totalMoisPrecedent: parMoisMap.get(cleMoisPrecedent) ?? 0,
    parCategorie: [...parCategorieMap.entries()]
      .map(([categorie, montant]) => ({ categorie, montant }))
      .sort((a, b) => b.montant - a.montant)
      .slice(0, 6),
  };
}
