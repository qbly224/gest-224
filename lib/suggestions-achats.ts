import "server-only";
import { prisma } from "@/lib/prisma";

// Même fenêtre que les échéances documentaires des Véhicules (cf.
// lib/suggestions-vehicules.ts) : une garantie expirée ou arrivant à
// échéance dans les 30 jours.
const JOURS_ALERTE_GARANTIE = 30;

export type SuggestionsAchats = {
  nbGarantiesBientotExpirees: number;
};

/**
 * Signal identifié dans docs/benchmarks/achats-personnel.md : le champ
 * `finGarantie` existe déjà en base sans suggestion associée - ce calcul
 * ne fait que l'exploiter, sur le même principe que les suggestions
 * d'échéance déjà construites pour les Véhicules.
 */
export async function calculerSuggestionsAchats(tenantId: string): Promise<SuggestionsAchats> {
  const seuil = new Date();
  seuil.setDate(seuil.getDate() + JOURS_ALERTE_GARANTIE);

  const nbGarantiesBientotExpirees = await prisma.objetPersonnel.count({
    where: { tenantId, finGarantie: { lt: seuil } },
  });

  return { nbGarantiesBientotExpirees };
}
