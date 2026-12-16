import "server-only";
import { prisma } from "@/lib/prisma";

// Une tâche sans échéance mais restée immobile plus longtemps que ce
// délai est considérée "oubliée" - au-delà, elle rejoint les tâches en
// retard dans la suggestion de replanification.
const JOURS_SANS_ECHEANCE_OUBLIEE = 7;
const MAX_ACTIONNABLES = 4;

export type TacheActionnable = { id: string; titre: string };

export type SuggestionsTaches = {
  nbTachesARepLanifier: number;
  tachesActionnables: TacheActionnable[];
};

/**
 * Tâches non terminées en retard (échéance dépassée) ou sans échéance et
 * restées sans mise à jour depuis plus d'une semaine - un signal simple
 * pour repérer ce qui traîne dans la liste, avec jusqu'à MAX_ACTIONNABLES
 * tâches proposées avec un bouton "Replanifier à demain" (cf.
 * lib/actions/taches.ts#replanifierTacheADemain).
 */
export async function calculerSuggestionsTaches(tenantId: string): Promise<SuggestionsTaches> {
  const maintenant = new Date();
  const seuilOubliee = new Date(maintenant);
  seuilOubliee.setDate(seuilOubliee.getDate() - JOURS_SANS_ECHEANCE_OUBLIEE);

  const where = {
    tenantId,
    statut: { not: "terminee" as const },
    OR: [{ echeance: { lt: maintenant } }, { echeance: null, updatedAt: { lt: seuilOubliee } }],
  };

  const [nbTachesARepLanifier, taches] = await Promise.all([
    prisma.tache.count({ where }),
    prisma.tache.findMany({
      where,
      orderBy: { updatedAt: "asc" },
      take: MAX_ACTIONNABLES,
      select: { id: true, titre: true },
    }),
  ]);

  return { nbTachesARepLanifier, tachesActionnables: taches };
}
