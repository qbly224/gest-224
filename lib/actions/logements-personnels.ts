"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { logementPersonnelSchema } from "@/lib/validation/logement-personnel";
import { withToast } from "@/lib/toast";
import type { ActionState } from "@/lib/actions/types";

function parseLogementForm(formData: FormData) {
  return logementPersonnelSchema.safeParse({
    nom: formData.get("nom"),
    type: formData.get("type") || "principale",
    adresse: formData.get("adresse") || undefined,
    notes: formData.get("notes") || undefined,
  });
}

export async function createLogementPersonnel(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const session = await requireSession();
  const parsed = parseLogementForm(formData);
  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors };
  }
  const data = parsed.data;

  await prisma.logementPersonnel.create({
    data: {
      tenantId: session.tenantId,
      nom: data.nom,
      type: data.type,
      adresse: data.adresse || null,
      notes: data.notes || null,
    },
  });

  revalidatePath("/logements");
  redirect(withToast("/logements", "Logement enregistré."));
}

export async function updateLogementPersonnel(
  logementId: string,
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const session = await requireSession();
  const parsed = parseLogementForm(formData);
  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors };
  }
  const data = parsed.data;

  const existing = await prisma.logementPersonnel.findFirst({
    where: { id: logementId, tenantId: session.tenantId },
  });
  if (!existing) {
    return { error: "Logement introuvable." };
  }

  await prisma.logementPersonnel.update({
    where: { id: logementId },
    data: {
      nom: data.nom,
      type: data.type,
      adresse: data.adresse || null,
      notes: data.notes || null,
    },
  });

  revalidatePath("/logements");
  revalidatePath(`/logements/${logementId}`);
  redirect(withToast("/logements", "Logement modifié."));
}

export async function supprimerLogementPersonnel(logementId: string): Promise<void> {
  const session = await requireSession();
  const existing = await prisma.logementPersonnel.findFirst({
    where: { id: logementId, tenantId: session.tenantId },
  });
  if (!existing) return;

  await prisma.logementPersonnel.delete({ where: { id: logementId } });

  revalidatePath("/logements");
  redirect(withToast("/logements", "Logement supprimé."));
}
