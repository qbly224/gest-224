"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { oeuvreCulturelleSchema } from "@/lib/validation/oeuvre-culturelle";
import { withToast } from "@/lib/toast";
import type { ActionState } from "@/lib/actions/types";

function parseOeuvreForm(formData: FormData) {
  return oeuvreCulturelleSchema.safeParse({
    type: formData.get("type") || "livre",
    titre: formData.get("titre"),
    auteur: formData.get("auteur") || undefined,
    statut: formData.get("statut") || "a_decouvrir",
    note: formData.get("note") || undefined,
    progression: formData.get("progression") || undefined,
    notes: formData.get("notes") || undefined,
  });
}

export async function createOeuvreCulturelle(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const session = await requireSession();
  const parsed = parseOeuvreForm(formData);
  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors };
  }
  const data = parsed.data;

  await prisma.oeuvreCulturelle.create({
    data: {
      tenantId: session.tenantId,
      type: data.type,
      titre: data.titre,
      auteur: data.auteur || null,
      statut: data.statut,
      note: data.note ?? null,
      progression: data.progression || null,
      notes: data.notes || null,
    },
  });

  revalidatePath("/culture");
  redirect(withToast("/culture", "Œuvre enregistrée."));
}

export async function updateOeuvreCulturelle(
  oeuvreId: string,
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const session = await requireSession();
  const parsed = parseOeuvreForm(formData);
  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors };
  }
  const data = parsed.data;

  const existing = await prisma.oeuvreCulturelle.findFirst({
    where: { id: oeuvreId, tenantId: session.tenantId },
  });
  if (!existing) {
    return { error: "Œuvre introuvable." };
  }

  await prisma.oeuvreCulturelle.update({
    where: { id: oeuvreId },
    data: {
      type: data.type,
      titre: data.titre,
      auteur: data.auteur || null,
      statut: data.statut,
      note: data.note ?? null,
      progression: data.progression || null,
      notes: data.notes || null,
    },
  });

  revalidatePath("/culture");
  revalidatePath(`/culture/${oeuvreId}`);
  redirect(withToast("/culture", "Œuvre modifiée."));
}

export async function supprimerOeuvreCulturelle(oeuvreId: string): Promise<void> {
  const session = await requireSession();
  const existing = await prisma.oeuvreCulturelle.findFirst({
    where: { id: oeuvreId, tenantId: session.tenantId },
  });
  if (!existing) return;

  await prisma.oeuvreCulturelle.delete({ where: { id: oeuvreId } });

  revalidatePath("/culture");
  redirect(withToast("/culture", "Œuvre supprimée."));
}
