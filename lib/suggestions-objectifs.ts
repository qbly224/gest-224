import "server-only";
import { prisma } from "@/lib/prisma";

// Marge tolérée avant de considérer un objectif "en retard" : la progression
// réelle peut être en-dessous de la progression attendue (calculée au
// prorata du temps écoulé entre la création et l'échéance) sans déclencher
// de suggestion tant que l'écart ne dépasse pas ce seuil.
const MARGE_RETARD_POINTS = 25;

export type SuggestionsObjectifs = {
  nbObjectifsEcheanceDepassee: number;
  nbObjectifsRythmeFaible: number;
};

/**
 * Deux signaux calculés sur les objectifs "en_cours" déjà en base : ceux
 * dont l'échéance est déjà passée, et ceux dont la progression est bien
 * en-dessous de ce qu'elle devrait être à ce stade (au prorata du temps
 * écoulé depuis la création jusqu'à l'échéance).
 */
export async function calculerSuggestionsObjectifs(tenantId: string): Promise<SuggestionsObjectifs> {
  const maintenant = new Date();

  const objectifs = await prisma.objectifPersonnel.findMany({
    where: { tenantId, statut: "en_cours", echeance: { not: null } },
    select: { echeance: true, progression: true, createdAt: true },
  });

  let nbObjectifsEcheanceDepassee = 0;
  let nbObjectifsRythmeFaible = 0;

  for (const objectif of objectifs) {
    const echeance = objectif.echeance as Date;
    if (echeance < maintenant) {
      nbObjectifsEcheanceDepassee++;
      continue;
    }

    const dureeTotale = echeance.getTime() - objectif.createdAt.getTime();
    if (dureeTotale <= 0) continue;
    const ecoule = maintenant.getTime() - objectif.createdAt.getTime();
    const progressionAttendue = Math.min(100, Math.max(0, (ecoule / dureeTotale) * 100));

    if (progressionAttendue - objectif.progression >= MARGE_RETARD_POINTS) {
      nbObjectifsRythmeFaible++;
    }
  }

  return { nbObjectifsEcheanceDepassee, nbObjectifsRythmeFaible };
}
