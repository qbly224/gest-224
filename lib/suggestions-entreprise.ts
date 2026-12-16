import "server-only";
import { prisma } from "@/lib/prisma";

const JOURS_DEVIS_SANS_REPONSE = 7;
const MOIS_CLIENT_INACTIF = 6;

export type SuggestionsEntreprise = {
  nbDevisSansReponse: number;
  nbClientsInactifs: number;
};

/**
 * Deux signaux simples, calculés sur les données déjà en base (pas de
 * nouvelle table) : des devis envoyés sans suite depuis plus d'une semaine,
 * et des clients sans aucun document depuis plusieurs mois - à relancer
 * avant qu'ils ne soient complètement perdus de vue.
 */
export async function calculerSuggestionsEntreprise(tenantId: string): Promise<SuggestionsEntreprise> {
  const maintenant = new Date();
  const seuilDevis = new Date(maintenant);
  seuilDevis.setDate(seuilDevis.getDate() - JOURS_DEVIS_SANS_REPONSE);
  const seuilClient = new Date(maintenant);
  seuilClient.setMonth(seuilClient.getMonth() - MOIS_CLIENT_INACTIF);

  const [nbDevisSansReponse, clients] = await Promise.all([
    prisma.document.count({
      where: { tenantId, type: "devis", statut: "envoye", dateEmission: { lt: seuilDevis } },
    }),
    prisma.client.findMany({
      where: { tenantId, actif: true },
      select: {
        documents: { select: { dateEmission: true }, orderBy: { dateEmission: "desc" }, take: 1 },
      },
    }),
  ]);

  const nbClientsInactifs = clients.filter(
    (c) => c.documents.length > 0 && c.documents[0].dateEmission < seuilClient
  ).length;

  return { nbDevisSansReponse, nbClientsInactifs };
}
