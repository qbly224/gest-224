"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { evenementPersonnelSchema } from "@/lib/validation/evenement-personnel";
import { withToast } from "@/lib/toast";
import type { ActionState } from "@/lib/actions/types";

function parseEvenementForm(formData: FormData) {
  return evenementPersonnelSchema.safeParse({
    titre: formData.get("titre"),
    debut: formData.get("debut"),
    fin: formData.get("fin") || undefined,
    lieu: formData.get("lieu") || undefined,
    description: formData.get("description") || undefined,
  });
}

export async function createEvenementPersonnel(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const session = await requireSession();
  const parsed = parseEvenementForm(formData);
  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors };
  }
  const data = parsed.data;

  await prisma.evenementPersonnel.create({
    data: {
      tenantId: session.tenantId,
      titre: data.titre,
      debut: new Date(data.debut),
      fin: data.fin ? new Date(data.fin) : null,
      lieu: data.lieu || null,
      description: data.description || null,
    },
  });

  revalidatePath("/calendrier");
  redirect(withToast("/calendrier", "Événement enregistré."));
}

export async function updateEvenementPersonnel(
  evenementId: string,
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const session = await requireSession();
  const parsed = parseEvenementForm(formData);
  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors };
  }
  const data = parsed.data;

  const existing = await prisma.evenementPersonnel.findFirst({
    where: { id: evenementId, tenantId: session.tenantId },
  });
  if (!existing) {
    return { error: "Événement introuvable." };
  }

  await prisma.evenementPersonnel.update({
    where: { id: evenementId },
    data: {
      titre: data.titre,
      debut: new Date(data.debut),
      fin: data.fin ? new Date(data.fin) : null,
      lieu: data.lieu || null,
      description: data.description || null,
    },
  });

  revalidatePath("/calendrier");
  revalidatePath(`/calendrier/${evenementId}`);
  redirect(withToast("/calendrier", "Événement modifié."));
}

export async function supprimerEvenementPersonnel(evenementId: string): Promise<void> {
  const session = await requireSession();
  const existing = await prisma.evenementPersonnel.findFirst({
    where: { id: evenementId, tenantId: session.tenantId },
  });
  if (!existing) return;

  await prisma.evenementPersonnel.delete({ where: { id: evenementId } });

  revalidatePath("/calendrier");
  redirect(withToast("/calendrier", "Événement supprimé."));
}
