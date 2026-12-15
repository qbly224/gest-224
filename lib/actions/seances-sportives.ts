"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { seanceSportiveSchema } from "@/lib/validation/seance-sportive";
import { withToast } from "@/lib/toast";
import type { ActionState } from "@/lib/actions/types";

function parseSeanceForm(formData: FormData) {
  return seanceSportiveSchema.safeParse({
    activite: formData.get("activite"),
    date: formData.get("date"),
    dureeMinutes: formData.get("dureeMinutes") || undefined,
    notes: formData.get("notes") || undefined,
  });
}

export async function createSeanceSportive(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const session = await requireSession();
  const parsed = parseSeanceForm(formData);
  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors };
  }
  const data = parsed.data;

  await prisma.seanceSportive.create({
    data: {
      tenantId: session.tenantId,
      activite: data.activite,
      date: new Date(data.date),
      dureeMinutes: data.dureeMinutes ?? null,
      notes: data.notes || null,
    },
  });

  revalidatePath("/sport");
  redirect(withToast("/sport", "Séance enregistrée."));
}

export async function updateSeanceSportive(
  seanceId: string,
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const session = await requireSession();
  const parsed = parseSeanceForm(formData);
  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors };
  }
  const data = parsed.data;

  const existing = await prisma.seanceSportive.findFirst({
    where: { id: seanceId, tenantId: session.tenantId },
  });
  if (!existing) {
    return { error: "Séance introuvable." };
  }

  await prisma.seanceSportive.update({
    where: { id: seanceId },
    data: {
      activite: data.activite,
      date: new Date(data.date),
      dureeMinutes: data.dureeMinutes ?? null,
      notes: data.notes || null,
    },
  });

  revalidatePath("/sport");
  revalidatePath(`/sport/${seanceId}`);
  redirect(withToast("/sport", "Séance modifiée."));
}

export async function supprimerSeanceSportive(seanceId: string): Promise<void> {
  const session = await requireSession();
  const existing = await prisma.seanceSportive.findFirst({
    where: { id: seanceId, tenantId: session.tenantId },
  });
  if (!existing) return;

  await prisma.seanceSportive.delete({ where: { id: seanceId } });

  revalidatePath("/sport");
  redirect(withToast("/sport", "Séance supprimée."));
}
