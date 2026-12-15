"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { bienSuccessionSchema, personneConfianceSchema } from "@/lib/validation/succession";
import { withToast } from "@/lib/toast";
import type { ActionState } from "@/lib/actions/types";

function parseBienForm(formData: FormData) {
  return bienSuccessionSchema.safeParse({
    nom: formData.get("nom"),
    description: formData.get("description") || undefined,
    valeurEstimee: formData.get("valeurEstimee") || undefined,
    documentPersonnelId: formData.get("documentPersonnelId") || undefined,
  });
}

export async function createBienSuccession(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const session = await requireSession();
  const parsed = parseBienForm(formData);
  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors };
  }
  const data = parsed.data;

  await prisma.bienSuccession.create({
    data: {
      tenantId: session.tenantId,
      nom: data.nom,
      description: data.description || null,
      valeurEstimee: data.valeurEstimee ?? null,
      documentPersonnelId: data.documentPersonnelId || null,
    },
  });

  revalidatePath("/succession");
  redirect(withToast("/succession", "Bien enregistré."));
}

export async function updateBienSuccession(
  bienId: string,
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const session = await requireSession();
  const parsed = parseBienForm(formData);
  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors };
  }
  const data = parsed.data;

  const existing = await prisma.bienSuccession.findFirst({
    where: { id: bienId, tenantId: session.tenantId },
  });
  if (!existing) {
    return { error: "Bien introuvable." };
  }

  await prisma.bienSuccession.update({
    where: { id: bienId },
    data: {
      nom: data.nom,
      description: data.description || null,
      valeurEstimee: data.valeurEstimee ?? null,
      documentPersonnelId: data.documentPersonnelId || null,
    },
  });

  revalidatePath("/succession");
  revalidatePath(`/succession/${bienId}`);
  redirect(withToast("/succession", "Bien modifié."));
}

export async function supprimerBienSuccession(bienId: string): Promise<void> {
  const session = await requireSession();
  const existing = await prisma.bienSuccession.findFirst({
    where: { id: bienId, tenantId: session.tenantId },
  });
  if (!existing) return;

  await prisma.bienSuccession.delete({ where: { id: bienId } });

  revalidatePath("/succession");
  redirect(withToast("/succession", "Bien supprimé."));
}

function parsePersonneForm(formData: FormData) {
  return personneConfianceSchema.safeParse({
    nom: formData.get("nom"),
    role: formData.get("role") || "autre",
    telephone: formData.get("telephone") || undefined,
    email: formData.get("email") || undefined,
    notes: formData.get("notes") || undefined,
  });
}

export async function createPersonneConfiance(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const session = await requireSession();
  const parsed = parsePersonneForm(formData);
  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors };
  }
  const data = parsed.data;

  await prisma.personneConfianceSuccession.create({
    data: {
      tenantId: session.tenantId,
      nom: data.nom,
      role: data.role,
      telephone: data.telephone || null,
      email: data.email || null,
      notes: data.notes || null,
    },
  });

  revalidatePath("/succession");
  redirect(withToast("/succession", "Personne de confiance enregistrée."));
}

export async function updatePersonneConfiance(
  personneId: string,
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const session = await requireSession();
  const parsed = parsePersonneForm(formData);
  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors };
  }
  const data = parsed.data;

  const existing = await prisma.personneConfianceSuccession.findFirst({
    where: { id: personneId, tenantId: session.tenantId },
  });
  if (!existing) {
    return { error: "Personne introuvable." };
  }

  await prisma.personneConfianceSuccession.update({
    where: { id: personneId },
    data: {
      nom: data.nom,
      role: data.role,
      telephone: data.telephone || null,
      email: data.email || null,
      notes: data.notes || null,
    },
  });

  revalidatePath("/succession");
  revalidatePath(`/succession/personnes/${personneId}`);
  redirect(withToast("/succession", "Personne de confiance modifiée."));
}

export async function supprimerPersonneConfiance(personneId: string): Promise<void> {
  const session = await requireSession();
  const existing = await prisma.personneConfianceSuccession.findFirst({
    where: { id: personneId, tenantId: session.tenantId },
  });
  if (!existing) return;

  await prisma.personneConfianceSuccession.delete({ where: { id: personneId } });

  revalidatePath("/succession");
  redirect(withToast("/succession", "Personne de confiance supprimée."));
}
