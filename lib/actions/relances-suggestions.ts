"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/auth";
import { envoyerEmail } from "@/lib/email";
import { withToast } from "@/lib/toast";
import { redirect } from "next/navigation";
import { SITE_URL } from "@/lib/site-url";

/**
 * Transforme en geste explicite de l'utilisateur les suggestions de
 * relance affichées sur le tableau de bord (devis sans réponse, clients
 * inactifs, membres non renouvelés) : un clic envoie UN email, jamais un
 * envoi groupé ni automatique - cf. règle "validation pour les actions
 * sensibles" du référentiel d'excellence fonctionnelle. Contrairement à
 * lib/relances.ts (relances de factures en retard, exécutées par un job
 * planifié sur tous les tenants), ces fonctions sont appelées directement
 * par un clic utilisateur sur un seul élément de son propre tenant.
 */

export async function envoyerRelanceDevis(documentId: string): Promise<void> {
  const session = await requireSession();

  const devis = await prisma.document.findFirst({
    where: { id: documentId, tenantId: session.tenantId, type: "devis" },
    include: {
      client: { select: { email: true } },
      tenant: { select: { raisonSociale: true } },
    },
  });
  if (!devis || !devis.client.email) {
    redirect(withToast("/tableau-de-bord", "Impossible d'envoyer la relance (email client manquant)."));
  }

  await envoyerEmail(
    devis.client.email,
    `Relance - devis ${devis.numero}`,
    `Bonjour,\n\n` +
      `Nous revenons vers vous au sujet du devis n° ${devis.numero} que nous vous avons envoyé. ` +
      `Est-il toujours d'actualité ? N'hésitez pas à nous contacter pour en discuter ou pour toute question.\n\n` +
      `Cordialement,\n${devis.tenant.raisonSociale}\n\n` +
      `Référence : ${SITE_URL}/devis/${devis.id}`
  );

  await prisma.document.update({
    where: { id: devis.id },
    data: { dernierRappelEnvoyeAt: new Date() },
  });

  revalidatePath("/tableau-de-bord");
  redirect(withToast("/tableau-de-bord", "Relance envoyée."));
}

export async function envoyerRelanceClient(clientId: string): Promise<void> {
  const session = await requireSession();

  const client = await prisma.client.findFirst({
    where: { id: clientId, tenantId: session.tenantId },
    include: { tenant: { select: { raisonSociale: true } } },
  });
  if (!client || !client.email) {
    redirect(withToast("/tableau-de-bord", "Impossible d'envoyer la relance (email client manquant)."));
  }

  await envoyerEmail(
    client.email,
    `${client.tenant.raisonSociale} - nous pensons à vous`,
    `Bonjour,\n\n` +
      `Cela fait un moment que nous n'avons pas eu l'occasion de travailler ensemble. ` +
      `N'hésitez pas à nous recontacter si vous avez un besoin, nous serions ravis de vous accompagner à nouveau.\n\n` +
      `Cordialement,\n${client.tenant.raisonSociale}`
  );

  revalidatePath("/tableau-de-bord");
  redirect(withToast("/tableau-de-bord", "Relance envoyée."));
}

export async function envoyerRelanceMembre(membreId: string): Promise<void> {
  const session = await requireSession();

  const membre = await prisma.membre.findFirst({
    where: { id: membreId, tenantId: session.tenantId },
    include: { tenant: { select: { raisonSociale: true } } },
  });
  if (!membre || !membre.email) {
    redirect(withToast("/tableau-de-bord", "Impossible d'envoyer la relance (email membre manquant)."));
  }

  await envoyerEmail(
    membre.email,
    `${membre.tenant.raisonSociale} - renouvellement de votre cotisation`,
    `Bonjour,\n\n` +
      `Nous n'avons pas encore enregistré le renouvellement de votre cotisation pour cette année. ` +
      `Pourriez-vous régulariser votre situation dès que possible ? N'hésitez pas à nous contacter en cas de question.\n\n` +
      `Cordialement,\n${membre.tenant.raisonSociale}`
  );

  revalidatePath("/tableau-de-bord");
  redirect(withToast("/tableau-de-bord", "Relance envoyée."));
}
