"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { automatisationSchema } from "@/lib/validation/automatisation";
import { withToast } from "@/lib/toast";
import type { ActionState } from "@/lib/actions/types";

function parseAutomatisationForm(formData: FormData) {
  return automatisationSchema.safeParse({
    nom: formData.get("nom"),
    declencheur: formData.get("declencheur") || "echeance_tache",
    joursAvant: formData.get("joursAvant") || 1,
  });
}

export async function createAutomatisation(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const session = await requireSession();
  const parsed = parseAutomatisationForm(formData);
  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors };
  }
  const data = parsed.data;

  await prisma.automatisationPersonnelle.create({
    data: {
      tenantId: session.tenantId,
      nom: data.nom,
      declencheur: data.declencheur,
      joursAvant: data.joursAvant,
    },
  });

  revalidatePath("/automatisations");
  redirect(withToast("/automatisations", "Automatisation enregistrée."));
}

export async function updateAutomatisation(
  automatisationId: string,
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const session = await requireSession();
  const parsed = parseAutomatisationForm(formData);
  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors };
  }
  const data = parsed.data;

  const existing = await prisma.automatisationPersonnelle.findFirst({
    where: { id: automatisationId, tenantId: session.tenantId },
  });
  if (!existing) {
    return { error: "Automatisation introuvable." };
  }

  await prisma.automatisationPersonnelle.update({
    where: { id: automatisationId },
    data: {
      nom: data.nom,
      declencheur: data.declencheur,
      joursAvant: data.joursAvant,
    },
  });

  revalidatePath("/automatisations");
  revalidatePath(`/automatisations/${automatisationId}`);
  return { success: true };
}

export async function supprimerAutomatisation(automatisationId: string): Promise<void> {
  const session = await requireSession();
  const existing = await prisma.automatisationPersonnelle.findFirst({
    where: { id: automatisationId, tenantId: session.tenantId },
  });
  if (!existing) return;

  await prisma.automatisationPersonnelle.delete({ where: { id: automatisationId } });

  revalidatePath("/automatisations");
  redirect(withToast("/automatisations", "Automatisation supprimée."));
}

export async function basculerActifAutomatisation(automatisationId: string): Promise<void> {
  const session = await requireSession();
  const existing = await prisma.automatisationPersonnelle.findFirst({
    where: { id: automatisationId, tenantId: session.tenantId },
  });
  if (!existing) return;

  await prisma.automatisationPersonnelle.update({
    where: { id: automatisationId },
    data: { actif: !existing.actif },
  });

  revalidatePath("/automatisations");
}
