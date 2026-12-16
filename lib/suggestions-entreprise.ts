import "server-only";
import { prisma } from "@/lib/prisma";

const JOURS_DEVIS_SANS_REPONSE = 7;
const MOIS_CLIENT_INACTIF = 6;
// Nombre d'éléments actionnables affichés par suggestion (avec bouton de
// relance) - le compte total, lui, reste exact et n'est pas plafonné.
const MAX_ACTIONNABLES = 4;

export type DevisActionnable = { id: string; numero: string; clientNom: string; clientEmail: string | null };
export type ClientActionnable = { id: string; nom: string; email: string | null };

export type SuggestionsEntreprise = {
  nbDevisSansReponse: number;
  devisActionnables: DevisActionnable[];
  nbClientsInactifs: number;
  clientsActionnables: ClientActionnable[];
};

function nomClient(client: {
  type: string;
  raisonSociale: string | null;
  civilite: string | null;
  prenom: string | null;
  nom: string | null;
}): string {
  if (client.type === "professionnel") return client.raisonSociale ?? "-";
  return [client.civilite, client.prenom, client.nom].filter(Boolean).join(" ") || "-";
}

/**
 * Deux signaux simples, calculés sur les données déjà en base (pas de
 * nouvelle table) : des devis envoyés sans suite depuis plus d'une
 * semaine, et des clients sans aucun document depuis plusieurs mois - à
 * relancer avant qu'ils ne soient complètement perdus de vue. En plus du
 * compte total, une liste plafonnée d'éléments actionnables (avec email
 * connu, et pour les devis pas déjà relancés récemment) permet d'afficher
 * un bouton "Envoyer la relance" par élément (cf.
 * lib/actions/relances-suggestions.ts).
 */
export async function calculerSuggestionsEntreprise(tenantId: string): Promise<SuggestionsEntreprise> {
  const maintenant = new Date();
  const seuilDevis = new Date(maintenant);
  seuilDevis.setDate(seuilDevis.getDate() - JOURS_DEVIS_SANS_REPONSE);
  const seuilClient = new Date(maintenant);
  seuilClient.setMonth(seuilClient.getMonth() - MOIS_CLIENT_INACTIF);

  const [nbDevisSansReponse, devisRecents, clients] = await Promise.all([
    prisma.document.count({
      where: { tenantId, type: "devis", statut: "envoye", dateEmission: { lt: seuilDevis } },
    }),
    prisma.document.findMany({
      where: {
        tenantId,
        type: "devis",
        statut: "envoye",
        dateEmission: { lt: seuilDevis },
        // Pas de relance renvoyée moins de JOURS_DEVIS_SANS_REPONSE jours
        // après la précédente - évite de pouvoir spammer le même client.
        OR: [{ dernierRappelEnvoyeAt: null }, { dernierRappelEnvoyeAt: { lt: seuilDevis } }],
      },
      orderBy: { dateEmission: "asc" },
      take: MAX_ACTIONNABLES,
      select: {
        id: true,
        numero: true,
        client: { select: { type: true, raisonSociale: true, civilite: true, prenom: true, nom: true, email: true } },
      },
    }),
    prisma.client.findMany({
      where: { tenantId, actif: true },
      select: {
        id: true,
        type: true,
        raisonSociale: true,
        civilite: true,
        prenom: true,
        nom: true,
        email: true,
        documents: { select: { dateEmission: true }, orderBy: { dateEmission: "desc" }, take: 1 },
      },
    }),
  ]);

  const clientsInactifs = clients.filter(
    (c) => c.documents.length > 0 && c.documents[0].dateEmission < seuilClient
  );

  return {
    nbDevisSansReponse,
    devisActionnables: devisRecents.map((d) => ({
      id: d.id,
      numero: d.numero,
      clientNom: nomClient(d.client),
      clientEmail: d.client.email,
    })),
    nbClientsInactifs: clientsInactifs.length,
    clientsActionnables: clientsInactifs
      .slice(0, MAX_ACTIONNABLES)
      .map((c) => ({ id: c.id, nom: nomClient(c), email: c.email })),
  };
}
