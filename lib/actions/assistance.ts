"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/auth";
import { requirePlatformAdmin } from "@/lib/auth-admin";
import { envoyerEmail } from "@/lib/email";
import { verifierLimite } from "@/lib/rate-limit";
import { withToast } from "@/lib/toast";
import { demandeSchema, messageSchema } from "@/lib/validation/assistance";
import type { ActionState } from "@/lib/actions/types";

const UNE_HEURE_MS = 60 * 60 * 1000;
const url = (chemin: string) => `${process.env.APP_URL ?? "http://localhost:3000"}${chemin}`;

/** Un email perdu ne doit pas faire échouer la demande : elle reste visible dans l'application. */
async function prevenir(destinataires: string[], sujet: string, corps: string) {
  for (const email of new Set(destinataires)) {
    try {
      await envoyerEmail(email, sujet, corps);
    } catch (err) {
      console.error("[assistance] Échec de l'envoi de l'email:", err);
    }
  }
}

async function prevenirEquipe(demandeId: string, sujet: string, intro: string) {
  const admins = await prisma.user.findMany({
    where: { estAdminPlateforme: true, actif: true },
    select: { email: true },
  });
  await prevenir(
    admins.map((a) => a.email),
    `Assistance UniGest : ${sujet}`,
    `${intro}\n\nLire et répondre :\n${url(`/admin/assistance/${demandeId}`)}`
  );
}

export async function creerDemande(_etat: ActionState, formData: FormData): Promise<ActionState> {
  const session = await requireSession({ comptable: true });

  const parsed = demandeSchema.safeParse({
    sujet: formData.get("sujet"),
    categorie: formData.get("categorie"),
    message: formData.get("message"),
  });
  if (!parsed.success) return { fieldErrors: parsed.error.flatten().fieldErrors };
  if (!(await verifierLimite(`assistance-demande:${session.userId}`, 5, UNE_HEURE_MS))) {
    return { error: "Vous avez déjà envoyé plusieurs demandes. Réessayez dans une heure ou complétez une demande existante." };
  }

  const { sujet, categorie, message } = parsed.data;
  const demande = await prisma.demandeAssistance.create({
    data: {
      tenantId: session.tenantId,
      userId: session.userId,
      sujet,
      categorie,
      messages: { create: { deLEquipe: false, contenu: message } },
    },
  });
  await prevenirEquipe(demande.id, sujet, "Une nouvelle demande d'assistance attend une réponse.");

  redirect(withToast(`/assistance/${demande.id}`, "Demande envoyée."));
}

/** Réponse de l'auteur : la demande repasse en attente de l'équipe, même si elle était résolue. */
export async function repondreDemande(id: string, _etat: ActionState, formData: FormData): Promise<ActionState> {
  const session = await requireSession({ comptable: true });
  const message = messageSchema.safeParse(formData.get("message"));
  if (!message.success) return { error: message.error.issues[0].message };

  const demande = await prisma.demandeAssistance.findFirst({ where: { id, userId: session.userId } });
  if (!demande) return { error: "Demande introuvable." };
  if (!(await verifierLimite(`assistance-message:${session.userId}`, 20, UNE_HEURE_MS))) {
    return { error: "Trop de messages envoyés. Réessayez dans une heure." };
  }

  await prisma.demandeAssistance.update({
    where: { id },
    data: { statut: "ouverte", messages: { create: { deLEquipe: false, contenu: message.data } } },
  });
  await prevenirEquipe(id, demande.sujet, "Un nouveau message a été ajouté à une demande d'assistance.");

  revalidatePath(`/assistance/${id}`);
  return { success: true };
}

export async function resoudreDemande(id: string): Promise<void> {
  const session = await requireSession({ comptable: true });
  await prisma.demandeAssistance.updateMany({
    where: { id, userId: session.userId },
    data: { statut: "resolue", reponseNonLue: false },
  });
  redirect(withToast("/assistance", "Demande marquée comme résolue."));
}

export async function repondreEquipe(id: string, _etat: ActionState, formData: FormData): Promise<ActionState> {
  await requirePlatformAdmin();
  const message = messageSchema.safeParse(formData.get("message"));
  if (!message.success) return { error: message.error.issues[0].message };

  const demande = await prisma.demandeAssistance.findUnique({
    where: { id },
    select: { sujet: true, user: { select: { email: true, actif: true } }, tenant: { select: { raisonSociale: true } } },
  });
  if (!demande) return { error: "Demande introuvable." };

  await prisma.demandeAssistance.update({
    where: { id },
    data: {
      statut: "repondue",
      reponseNonLue: true,
      messages: { create: { deLEquipe: true, contenu: message.data } },
    },
  });
  if (demande.user.actif) {
    await prevenir(
      [demande.user.email],
      `Réponse à votre demande : ${demande.sujet}`,
      `${message.data}\n\n` +
        `Pour répondre, ouvrez la demande depuis votre espace « ${demande.tenant.raisonSociale} » (les réponses à cet email ne sont pas lues) :\n` +
        url(`/assistance/${id}`)
    );
  }

  revalidatePath(`/admin/assistance/${id}`);
  return { success: true };
}

export async function resoudreEquipe(id: string): Promise<void> {
  await requirePlatformAdmin();
  await prisma.demandeAssistance.updateMany({ where: { id }, data: { statut: "resolue" } });
  redirect(withToast("/admin/assistance", "Demande marquée comme résolue."));
}
