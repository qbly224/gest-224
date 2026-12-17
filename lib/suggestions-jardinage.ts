import "server-only";
import { prisma } from "@/lib/prisma";

const MAX_ACTIONNABLES = 4;

export type PlanteActionnable = { id: string; nom: string };

export type SuggestionsJardinage = {
  nbPlantesAArroser: number;
  plantesActionnables: PlanteActionnable[];
};

/**
 * Même logique que le badge d'arrosage affiché sur /jardinage (cf.
 * BadgeArrosage dans app/(app)/jardinage/page.tsx) : une plante est à
 * arroser dès que le nombre de jours restants avant la prochaine échéance
 * (fréquence - jours écoulés depuis le dernier arrosage) tombe à 1 jour
 * ou moins. Les plantes sans fréquence ou sans dernier arrosage renseigné
 * ne sont pas incluses (même exclusion que le badge). Une liste
 * plafonnée de plantes actionnables permet un bouton "Marquer comme
 * arrosée" en un clic (cf. lib/actions/plantes.ts).
 */
export async function calculerSuggestionsJardinage(tenantId: string): Promise<SuggestionsJardinage> {
  const plantes = await prisma.plantePersonnelle.findMany({
    where: { tenantId, frequenceArrosageJours: { not: null }, dernierArrosage: { not: null } },
    select: { id: true, nom: true, frequenceArrosageJours: true, dernierArrosage: true },
  });

  const maintenant = Date.now();
  const aArroser = plantes.filter((p) => {
    const joursDepuis = Math.floor((maintenant - p.dernierArrosage!.getTime()) / (1000 * 60 * 60 * 24));
    const joursRestants = p.frequenceArrosageJours! - joursDepuis;
    return joursRestants <= 1;
  });

  return {
    nbPlantesAArroser: aArroser.length,
    plantesActionnables: aArroser.slice(0, MAX_ACTIONNABLES).map((p) => ({ id: p.id, nom: p.nom })),
  };
}
