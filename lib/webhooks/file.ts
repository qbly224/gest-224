import "server-only";
import type { LivraisonWebhook, PointWebhook } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { dechiffrer } from "@/lib/crypto-sensible";
import { enqueuerEmails } from "@/lib/jobs/email";
import { SITE_URL } from "@/lib/site-url";
import { creerEnvoyeur, signer, type Envoyeur } from "@/lib/webhooks/envoi";
import { DELAIS_MINUTES, CONSERVATION_JOURS } from "@/lib/webhooks/regles";

const LOT_MAX = 40;
const CONCURRENCE = 10;
const MINUTE = 60_000;

type Livraison = LivraisonWebhook & { webhook: PointWebhook };

const envoyerParDefaut = creerEnvoyeur();

/** Un essai d'envoi. `reessayer: false` pour un test déclenché à la main. */
export async function livrer(
  livraison: Livraison,
  { envoyer = envoyerParDefaut, reessayer = true }: { envoyer?: Envoyeur; reessayer?: boolean } = {}
): Promise<"livree" | "en_attente" | "echec" | "ignoree"> {
  const tentative = livraison.tentatives + 1;
  // Réservée avant l'envoi : deux passages simultanés n'envoient pas deux
  // fois, et un arrêt du serveur en cours d'envoi laisse la livraison en file.
  const { count } = await prisma.livraisonWebhook.updateMany({
    where: { id: livraison.id, statut: "en_attente", tentatives: livraison.tentatives },
    data: { tentatives: tentative, prochaineTentative: new Date(Date.now() + 2 * MINUTE) },
  });
  if (count === 0) return "ignoree";

  const horodatage = Math.floor(Date.now() / 1000);
  const { code, erreur } = await envoyer(livraison.webhook.url, livraison.corps, {
    "Content-Type": "application/json; charset=utf-8",
    "User-Agent": "UniGest-Webhooks/1.0",
    "UniGest-Evenement": livraison.evenement,
    "UniGest-Livraison": livraison.id,
    "UniGest-Signature": `t=${horodatage},v1=${signer(dechiffrer(livraison.webhook.secretChiffre), horodatage, livraison.corps)}`,
  });

  const recue = code !== null && code >= 200 && code < 300;
  const delai = reessayer ? DELAIS_MINUTES[tentative - 1] : undefined;
  const statut = recue ? "livree" : delai === undefined ? "echec" : "en_attente";
  await prisma.livraisonWebhook.updateMany({
    where: { id: livraison.id },
    data: {
      statut,
      codeReponse: code,
      erreur: erreur ?? null,
      ...(statut === "en_attente" ? { prochaineTentative: new Date(Date.now() + delai! * MINUTE) } : {}),
    },
  });
  if (statut === "echec" && reessayer) await suspendreSiMuet(livraison);
  return statut;
}

/** Suspend une adresse qui n'a rien reçu pendant tous les essais d'une livraison, et prévient le propriétaire. */
async function suspendreSiMuet({ webhook, createdAt }: Livraison) {
  const recues = await prisma.livraisonWebhook.count({
    where: { webhookId: webhook.id, statut: "livree", createdAt: { gte: createdAt } },
  });
  if (recues > 0) return;
  const { count } = await prisma.pointWebhook.updateMany({
    where: { id: webhook.id, actif: true },
    data: { actif: false },
  });
  if (count === 0) return;
  const proprietaires = await prisma.user.findMany({
    where: { tenantId: webhook.tenantId, role: "owner", actif: true },
    select: { email: true },
  });
  await enqueuerEmails(
    webhook.tenantId,
    proprietaires.map(({ email }) => ({
      destinataire: email,
      sujet: "Un webhook UniGest a été suspendu",
      corps:
        `Bonjour,\n\nL'adresse ${new URL(webhook.url).origin} ne répond plus correctement à nos envois. ` +
        `Après ${DELAIS_MINUTES.length + 1} essais, nous avons suspendu ce webhook.\n\n` +
        `Une fois le problème réglé, réactivez-le depuis la page Intégrations :\n${SITE_URL}/integrations`,
    }))
  );
}

/** Vide la file (cf. app/api/cron/traiter-file-emails/route.ts). */
export async function traiterWebhooks(envoyer?: Envoyeur) {
  await prisma.livraisonWebhook.deleteMany({
    where: { createdAt: { lt: new Date(Date.now() - CONSERVATION_JOURS * 24 * 60 * MINUTE) } },
  });
  const lot = await prisma.livraisonWebhook.findMany({
    where: {
      statut: "en_attente",
      prochaineTentative: { lte: new Date() },
      webhook: { actif: true, tenant: { actif: true } },
    },
    include: { webhook: true },
    orderBy: { prochaineTentative: "asc" },
    take: LOT_MAX,
  });

  const bilan = { livree: 0, en_attente: 0, echec: 0, ignoree: 0 };
  for (let i = 0; i < lot.length; i += CONCURRENCE) {
    const resultats = await Promise.allSettled(lot.slice(i, i + CONCURRENCE).map((l) => livrer(l, { envoyer })));
    for (const r of resultats) {
      if (r.status === "fulfilled") bilan[r.value] += 1;
      else console.error("[webhooks] échec de traitement :", r.reason);
    }
  }
  return bilan;
}
