"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { voyagePersonnelSchema } from "@/lib/validation/voyage-personnel";
import { withToast } from "@/lib/toast";
import type { ActionState } from "@/lib/actions/types";

function parseVoyageForm(formData: FormData) {
  return voyagePersonnelSchema.safeParse({
    destination: formData.get("destination"),
    dateDebut: formData.get("dateDebut") || undefined,
    dateFin: formData.get("dateFin") || undefined,
    budget: formData.get("budget") || undefined,
    statut: formData.get("statut") || "projet",
    notes: formData.get("notes") || undefined,
  });
}

export async function createVoyagePersonnel(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const session = await requireSession();
  const parsed = parseVoyageForm(formData);
  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors };
  }
  const data = parsed.data;

  await prisma.voyagePersonnel.create({
    data: {
      tenantId: session.tenantId,
      destination: data.destination,
      dateDebut: data.dateDebut ? new Date(data.dateDebut) : null,
      dateFin: data.dateFin ? new Date(data.dateFin) : null,
      budget: data.budget ?? null,
      statut: data.statut,
      notes: data.notes || null,
    },
  });

  revalidatePath("/voyages");
  redirect(withToast("/voyages", "Voyage enregistré."));
}

export async function updateVoyagePersonnel(
  voyageId: string,
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const session = await requireSession();
  const parsed = parseVoyageForm(formData);
  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors };
  }
  const data = parsed.data;

  const existing = await prisma.voyagePersonnel.findFirst({
    where: { id: voyageId, tenantId: session.tenantId },
  });
  if (!existing) {
    return { error: "Voyage introuvable." };
  }

  await prisma.voyagePersonnel.update({
    where: { id: voyageId },
    data: {
      destination: data.destination,
      dateDebut: data.dateDebut ? new Date(data.dateDebut) : null,
      dateFin: data.dateFin ? new Date(data.dateFin) : null,
      budget: data.budget ?? null,
      statut: data.statut,
      notes: data.notes || null,
    },
  });

  revalidatePath("/voyages");
  revalidatePath(`/voyages/${voyageId}`);
  redirect(withToast("/voyages", "Voyage modifié."));
}

export async function supprimerVoyagePersonnel(voyageId: string): Promise<void> {
  const session = await requireSession();
  const existing = await prisma.voyagePersonnel.findFirst({
    where: { id: voyageId, tenantId: session.tenantId },
  });
  if (!existing) return;

  await prisma.voyagePersonnel.delete({ where: { id: voyageId } });

  revalidatePath("/voyages");
  redirect(withToast("/voyages", "Voyage supprimé."));
}
