"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { etapeParcoursSchema } from "@/lib/validation/etape-parcours";
import { withToast } from "@/lib/toast";
import type { ActionState } from "@/lib/actions/types";

function parseEtapeForm(formData: FormData) {
  return etapeParcoursSchema.safeParse({
    type: formData.get("type") || "emploi",
    titre: formData.get("titre"),
    organisation: formData.get("organisation") || undefined,
    dateDebut: formData.get("dateDebut") || undefined,
    dateFin: formData.get("dateFin") || undefined,
    description: formData.get("description") || undefined,
  });
}

export async function createEtapeParcours(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const session = await requireSession();
  const parsed = parseEtapeForm(formData);
  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors };
  }
  const data = parsed.data;

  await prisma.etapeParcours.create({
    data: {
      tenantId: session.tenantId,
      type: data.type,
      titre: data.titre,
      organisation: data.organisation || null,
      dateDebut: data.dateDebut ? new Date(data.dateDebut) : null,
      dateFin: data.dateFin ? new Date(data.dateFin) : null,
      description: data.description || null,
    },
  });

  revalidatePath("/carriere");
  redirect(withToast("/carriere", "Étape enregistrée."));
}

export async function updateEtapeParcours(
  etapeId: string,
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const session = await requireSession();
  const parsed = parseEtapeForm(formData);
  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors };
  }
  const data = parsed.data;

  const existing = await prisma.etapeParcours.findFirst({
    where: { id: etapeId, tenantId: session.tenantId },
  });
  if (!existing) {
    return { error: "Étape introuvable." };
  }

  await prisma.etapeParcours.update({
    where: { id: etapeId },
    data: {
      type: data.type,
      titre: data.titre,
      organisation: data.organisation || null,
      dateDebut: data.dateDebut ? new Date(data.dateDebut) : null,
      dateFin: data.dateFin ? new Date(data.dateFin) : null,
      description: data.description || null,
    },
  });

  revalidatePath("/carriere");
  revalidatePath(`/carriere/${etapeId}`);
  redirect(withToast("/carriere", "Étape modifiée."));
}

export async function supprimerEtapeParcours(etapeId: string): Promise<void> {
  const session = await requireSession();
  const existing = await prisma.etapeParcours.findFirst({
    where: { id: etapeId, tenantId: session.tenantId },
  });
  if (!existing) return;

  await prisma.etapeParcours.delete({ where: { id: etapeId } });

  revalidatePath("/carriere");
  redirect(withToast("/carriere", "Étape supprimée."));
}
