import "server-only";
import { randomUUID } from "crypto";
import { prisma } from "@/lib/prisma";
import { lireUn } from "@/lib/api/lecture";
import { EVENEMENTS } from "@/lib/webhooks/evenements";

export const corpsEvenement = (evenement: string, donnees: unknown) =>
  JSON.stringify({ id: randomUUID(), evenement, creeLe: new Date().toISOString(), donnees });

/**
 * Met en file l'événement correspondant à une action, pour chaque webhook
 * abonné. Comme le journal d'audit : un échec ici ne fait jamais échouer
 * l'action de l'utilisateur.
 */
export async function emettreEvenement(tenantId: string, action: string, entiteId: string): Promise<void> {
  const evenement = EVENEMENTS.find((e) => e.action === action);
  if (!evenement) return;
  try {
    const abonnes = await prisma.pointWebhook.findMany({
      where: { tenantId, actif: true, evenements: { has: evenement.nom } },
      select: { id: true },
    });
    if (abonnes.length === 0) return;
    const donnees = await lireUn(evenement.ressource, tenantId, entiteId);
    if (!donnees) return;
    const corps = corpsEvenement(evenement.nom, donnees);
    await prisma.livraisonWebhook.createMany({
      data: abonnes.map(({ id }) => ({ webhookId: id, evenement: evenement.nom, corps })),
    });
  } catch (erreur) {
    console.error("[webhooks] échec de mise en file :", erreur);
  }
}
