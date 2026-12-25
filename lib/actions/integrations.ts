"use server";

import { randomBytes } from "crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getTranslations } from "next-intl/server";
import { prisma } from "@/lib/prisma";
import { enregistrerAudit } from "@/lib/audit";
import { chiffrer } from "@/lib/crypto-sensible";
import { exigerIntegrations } from "@/lib/integrations/acces";
import { nouvelleCle } from "@/lib/api/cles";
import { verifierLimite } from "@/lib/rate-limit";
import { withToast } from "@/lib/toast";
import { corpsEvenement } from "@/lib/webhooks/emettre";
import { EVENEMENT_TEST, evenementsPour } from "@/lib/webhooks/evenements";
import { urlWebhookValide } from "@/lib/webhooks/envoi";
import { livrer } from "@/lib/webhooks/file";
import { CLES_MAX, WEBHOOKS_MAX } from "@/lib/webhooks/regles";
import type { ActionState } from "@/lib/actions/types";

export type EtatCle = ActionState & { cle?: string };

export async function creerCle(_prev: EtatCle, formData: FormData): Promise<EtatCle> {
  const session = await exigerIntegrations();
  const t = await getTranslations("app.integrations");
  const nom = z.string().trim().min(1).max(80).safeParse(formData.get("nom"));
  if (!nom.success) return { fieldErrors: { nom: [t("nomRequis")] } };
  if ((await prisma.cleApi.count({ where: { tenantId: session.tenantId } })) >= CLES_MAX) {
    return { error: t("clesMax", { max: CLES_MAX }) };
  }

  const ecriture = formData.get("droits") === "ecriture";
  const { cle, prefixe, cleHash } = nouvelleCle();
  const { id } = await prisma.cleApi.create({
    data: { tenantId: session.tenantId, nom: nom.data, prefixe, cleHash, ecriture },
  });
  await enregistrerAudit({
    tenantId: session.tenantId,
    userId: session.userId,
    action: "api.cle_creee",
    entite: "cle_api",
    entiteId: id,
    details: { nom: nom.data, ecriture },
  });
  revalidatePath("/integrations");
  return { success: true, cle };
}

export async function revoquerCle(id: string): Promise<void> {
  const session = await exigerIntegrations();
  const t = await getTranslations("app.integrations");
  const cle = await prisma.cleApi.findFirst({ where: { id, tenantId: session.tenantId } });
  if (!cle) return;
  await prisma.cleApi.deleteMany({ where: { id, tenantId: session.tenantId } });
  await enregistrerAudit({
    tenantId: session.tenantId,
    userId: session.userId,
    action: "api.cle_revoquee",
    entite: "cle_api",
    entiteId: id,
    details: { nom: cle.nom },
  });
  redirect(withToast("/integrations", t("cleRevoquee")));
}

export async function creerWebhook(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const session = await exigerIntegrations();
  const t = await getTranslations("app.integrations");
  const url = String(formData.get("url") ?? "").trim();
  const proposes = evenementsPour(session.typeCompte).map((e) => e.nom);
  const evenements = proposes.filter((e) => formData.getAll("evenements").includes(e));

  const fieldErrors: Record<string, string[]> = {};
  if (!urlWebhookValide(url)) fieldErrors.url = [t("urlInvalide")];
  if (evenements.length === 0) fieldErrors.evenements = [t("evenementRequis")];
  if (Object.keys(fieldErrors).length > 0) return { fieldErrors };
  if ((await prisma.pointWebhook.count({ where: { tenantId: session.tenantId } })) >= WEBHOOKS_MAX) {
    return { error: t("webhooksMax", { max: WEBHOOKS_MAX }) };
  }

  const { id } = await prisma.pointWebhook.create({
    data: {
      tenantId: session.tenantId,
      url,
      evenements,
      secretChiffre: chiffrer(`whsec_${randomBytes(32).toString("base64url")}`),
    },
  });
  await enregistrerAudit({
    tenantId: session.tenantId,
    userId: session.userId,
    action: "webhook.cree",
    entite: "webhook",
    entiteId: id,
    // L'adresse complète peut contenir un secret (Slack, Zapier...).
    details: { site: new URL(url).origin, evenements },
  });
  redirect(withToast("/integrations", t("webhookCree")));
}

export async function basculerWebhook(id: string): Promise<void> {
  const session = await exigerIntegrations();
  const webhook = await prisma.pointWebhook.findFirst({ where: { id, tenantId: session.tenantId } });
  if (!webhook) return;
  await prisma.pointWebhook.updateMany({
    where: { id, tenantId: session.tenantId },
    data: { actif: !webhook.actif },
  });
  revalidatePath("/integrations");
}

export async function supprimerWebhook(id: string): Promise<void> {
  const session = await exigerIntegrations();
  const t = await getTranslations("app.integrations");
  const webhook = await prisma.pointWebhook.findFirst({ where: { id, tenantId: session.tenantId } });
  if (!webhook) return;
  await prisma.pointWebhook.deleteMany({ where: { id, tenantId: session.tenantId } });
  await enregistrerAudit({
    tenantId: session.tenantId,
    userId: session.userId,
    action: "webhook.supprime",
    entite: "webhook",
    entiteId: id,
    details: { site: new URL(webhook.url).origin },
  });
  redirect(withToast("/integrations", t("webhookSupprime")));
}

/** Envoie tout de suite un événement « test », sans nouvel essai en cas d'échec. */
export async function testerWebhook(id: string): Promise<void> {
  const session = await exigerIntegrations();
  const t = await getTranslations("app.integrations");
  const webhook = await prisma.pointWebhook.findFirst({ where: { id, tenantId: session.tenantId } });
  if (!webhook) return;
  if (!(await verifierLimite(`webhook-test:${session.tenantId}`, 10, 60_000))) {
    redirect(withToast("/integrations", t("testLimite")));
  }
  const livraison = await prisma.livraisonWebhook.create({
    data: {
      webhookId: id,
      evenement: EVENEMENT_TEST,
      corps: corpsEvenement(EVENEMENT_TEST, { message: "Test UniGest" }),
      // Hors de portée de la tâche planifiée pendant l'envoi immédiat.
      prochaineTentative: new Date(Date.now() + 60_000),
    },
    include: { webhook: true },
  });
  const statut = await livrer(livraison, { reessayer: false });
  redirect(withToast("/integrations", statut === "livree" ? t("testRecu") : t("testEchec")));
}
