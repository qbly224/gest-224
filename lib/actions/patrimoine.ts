"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { actifPatrimonialSchema, valeurHistoriqueSchema } from "@/lib/validation/patrimoine";
import { withToast } from "@/lib/toast";
import type { ActionState } from "@/lib/actions/types";

function parseActifForm(formData: FormData) {
  return actifPatrimonialSchema.safeParse({
    nom: formData.get("nom"),
    type: formData.get("type") || "epargne",
    valeurActuelle: formData.get("valeurActuelle") || undefined,
    notes: formData.get("notes") || undefined,
  });
}

export async function createActifPatrimonial(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const session = await requireSession();
  const parsed = parseActifForm(formData);
  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors };
  }
  const data = parsed.data;

  await prisma.actifPatrimonial.create({
    data: {
      tenantId: session.tenantId,
      nom: data.nom,
      type: data.type,
      valeurActuelle: data.valeurActuelle ?? null,
      notes: data.notes || null,
    },
  });

  revalidatePath("/patrimoine");
  redirect(withToast("/patrimoine", "Actif enregistré."));
}

export async function updateActifPatrimonial(
  actifId: string,
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const session = await requireSession();
  const parsed = parseActifForm(formData);
  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors };
  }
  const data = parsed.data;

  const existing = await prisma.actifPatrimonial.findFirst({
    where: { id: actifId, tenantId: session.tenantId },
  });
  if (!existing) {
    return { error: "Actif introuvable." };
  }

  await prisma.actifPatrimonial.update({
    where: { id: actifId },
    data: {
      nom: data.nom,
      type: data.type,
      valeurActuelle: data.valeurActuelle ?? null,
      notes: data.notes || null,
    },
  });

  revalidatePath("/patrimoine");
  revalidatePath(`/patrimoine/${actifId}`);
  redirect(withToast(`/patrimoine/${actifId}`, "Actif modifié."));
}

export async function supprimerActifPatrimonial(actifId: string): Promise<void> {
  const session = await requireSession();
  const existing = await prisma.actifPatrimonial.findFirst({
    where: { id: actifId, tenantId: session.tenantId },
  });
  if (!existing) return;

  await prisma.actifPatrimonial.delete({ where: { id: actifId } });

  revalidatePath("/patrimoine");
  redirect(withToast("/patrimoine", "Actif supprimé."));
}

export async function ajouterValeurHistorique(
  actifId: string,
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const session = await requireSession();
  const actif = await prisma.actifPatrimonial.findFirst({
    where: { id: actifId, tenantId: session.tenantId },
  });
  if (!actif) {
    return { error: "Actif introuvable." };
  }

  const parsed = valeurHistoriqueSchema.safeParse({
    date: formData.get("date"),
    valeur: formData.get("valeur"),
  });
  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors };
  }

  await prisma.valeurHistoriquePatrimoine.create({
    data: {
      actifId,
      date: new Date(parsed.data.date),
      valeur: parsed.data.valeur,
    },
  });

  revalidatePath(`/patrimoine/${actifId}`);
  redirect(withToast(`/patrimoine/${actifId}`, "Valeur ajoutée."));
}

export async function supprimerValeurHistorique(
  actifId: string,
  valeurId: string
): Promise<void> {
  const session = await requireSession();
  const actif = await prisma.actifPatrimonial.findFirst({
    where: { id: actifId, tenantId: session.tenantId },
  });
  if (!actif) return;

  await prisma.valeurHistoriquePatrimoine.deleteMany({
    where: { id: valeurId, actifId },
  });

  revalidatePath(`/patrimoine/${actifId}`);
}
