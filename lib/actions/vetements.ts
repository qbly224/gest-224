"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { vetementSchema } from "@/lib/validation/vetement";
import { withToast } from "@/lib/toast";
import type { ActionState } from "@/lib/actions/types";

function parseVetementForm(formData: FormData) {
  return vetementSchema.safeParse({
    nom: formData.get("nom"),
    categorie: formData.get("categorie") || "autre",
    taille: formData.get("taille") || undefined,
    couleur: formData.get("couleur") || undefined,
    notes: formData.get("notes") || undefined,
  });
}

export async function createVetement(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const session = await requireSession();
  const parsed = parseVetementForm(formData);
  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors };
  }
  const data = parsed.data;

  await prisma.vetementPersonnel.create({
    data: {
      tenantId: session.tenantId,
      nom: data.nom,
      categorie: data.categorie,
      taille: data.taille || null,
      couleur: data.couleur || null,
      notes: data.notes || null,
    },
  });

  revalidatePath("/garde-robe");
  redirect(withToast("/garde-robe", "Vêtement enregistré."));
}

export async function updateVetement(
  vetementId: string,
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const session = await requireSession();
  const parsed = parseVetementForm(formData);
  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors };
  }
  const data = parsed.data;

  const existing = await prisma.vetementPersonnel.findFirst({
    where: { id: vetementId, tenantId: session.tenantId },
  });
  if (!existing) {
    return { error: "Vêtement introuvable." };
  }

  await prisma.vetementPersonnel.update({
    where: { id: vetementId },
    data: {
      nom: data.nom,
      categorie: data.categorie,
      taille: data.taille || null,
      couleur: data.couleur || null,
      notes: data.notes || null,
    },
  });

  revalidatePath("/garde-robe");
  revalidatePath(`/garde-robe/${vetementId}`);
  redirect(withToast("/garde-robe", "Vêtement modifié."));
}

export async function supprimerVetement(vetementId: string): Promise<void> {
  const session = await requireSession();
  const existing = await prisma.vetementPersonnel.findFirst({
    where: { id: vetementId, tenantId: session.tenantId },
  });
  if (!existing) return;

  await prisma.vetementPersonnel.delete({ where: { id: vetementId } });

  revalidatePath("/garde-robe");
  redirect(withToast("/garde-robe", "Vêtement supprimé."));
}
