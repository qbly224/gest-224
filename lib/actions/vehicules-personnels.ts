"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { vehiculePersonnelSchema } from "@/lib/validation/vehicule-personnel";
import { withToast } from "@/lib/toast";
import type { ActionState } from "@/lib/actions/types";

function parseVehiculeForm(formData: FormData) {
  return vehiculePersonnelSchema.safeParse({
    marque: formData.get("marque"),
    modele: formData.get("modele"),
    immatriculation: formData.get("immatriculation") || undefined,
    kilometrage: formData.get("kilometrage") || undefined,
    dateAssurance: formData.get("dateAssurance") || undefined,
    dateControleTechnique: formData.get("dateControleTechnique") || undefined,
    notes: formData.get("notes") || undefined,
  });
}

export async function createVehiculePersonnel(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const session = await requireSession();
  const parsed = parseVehiculeForm(formData);
  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors };
  }
  const data = parsed.data;

  await prisma.vehiculePersonnel.create({
    data: {
      tenantId: session.tenantId,
      marque: data.marque,
      modele: data.modele,
      immatriculation: data.immatriculation || null,
      kilometrage: data.kilometrage ?? null,
      dateAssurance: data.dateAssurance ? new Date(data.dateAssurance) : null,
      dateControleTechnique: data.dateControleTechnique
        ? new Date(data.dateControleTechnique)
        : null,
      notes: data.notes || null,
    },
  });

  revalidatePath("/vehicules");
  redirect(withToast("/vehicules", "Véhicule enregistré."));
}

export async function updateVehiculePersonnel(
  vehiculeId: string,
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const session = await requireSession();
  const parsed = parseVehiculeForm(formData);
  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors };
  }
  const data = parsed.data;

  const existing = await prisma.vehiculePersonnel.findFirst({
    where: { id: vehiculeId, tenantId: session.tenantId },
  });
  if (!existing) {
    return { error: "Véhicule introuvable." };
  }

  await prisma.vehiculePersonnel.update({
    where: { id: vehiculeId },
    data: {
      marque: data.marque,
      modele: data.modele,
      immatriculation: data.immatriculation || null,
      kilometrage: data.kilometrage ?? null,
      dateAssurance: data.dateAssurance ? new Date(data.dateAssurance) : null,
      dateControleTechnique: data.dateControleTechnique
        ? new Date(data.dateControleTechnique)
        : null,
      notes: data.notes || null,
    },
  });

  revalidatePath("/vehicules");
  revalidatePath(`/vehicules/${vehiculeId}`);
  redirect(withToast("/vehicules", "Véhicule modifié."));
}

export async function supprimerVehiculePersonnel(vehiculeId: string): Promise<void> {
  const session = await requireSession();
  const existing = await prisma.vehiculePersonnel.findFirst({
    where: { id: vehiculeId, tenantId: session.tenantId },
  });
  if (!existing) return;

  await prisma.vehiculePersonnel.delete({ where: { id: vehiculeId } });

  revalidatePath("/vehicules");
  redirect(withToast("/vehicules", "Véhicule supprimé."));
}
