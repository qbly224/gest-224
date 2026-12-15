"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { rendezVousSanteSchema } from "@/lib/validation/rendez-vous-sante";
import { withToast } from "@/lib/toast";
import type { ActionState } from "@/lib/actions/types";

function parseRendezVousForm(formData: FormData) {
  return rendezVousSanteSchema.safeParse({
    motif: formData.get("motif"),
    professionnel: formData.get("professionnel") || undefined,
    date: formData.get("date"),
    lieu: formData.get("lieu") || undefined,
    notes: formData.get("notes") || undefined,
  });
}

export async function createRendezVousSante(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const session = await requireSession();
  const parsed = parseRendezVousForm(formData);
  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors };
  }
  const data = parsed.data;

  await prisma.rendezVousSante.create({
    data: {
      tenantId: session.tenantId,
      motif: data.motif,
      professionnel: data.professionnel || null,
      date: new Date(data.date),
      lieu: data.lieu || null,
      notes: data.notes || null,
    },
  });

  revalidatePath("/sante");
  redirect(withToast("/sante", "Rendez-vous enregistré."));
}

export async function updateRendezVousSante(
  rdvId: string,
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const session = await requireSession();
  const parsed = parseRendezVousForm(formData);
  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors };
  }
  const data = parsed.data;

  const existing = await prisma.rendezVousSante.findFirst({
    where: { id: rdvId, tenantId: session.tenantId },
  });
  if (!existing) {
    return { error: "Rendez-vous introuvable." };
  }

  await prisma.rendezVousSante.update({
    where: { id: rdvId },
    data: {
      motif: data.motif,
      professionnel: data.professionnel || null,
      date: new Date(data.date),
      lieu: data.lieu || null,
      notes: data.notes || null,
    },
  });

  revalidatePath("/sante");
  revalidatePath(`/sante/${rdvId}`);
  redirect(withToast("/sante", "Rendez-vous modifié."));
}

export async function supprimerRendezVousSante(rdvId: string): Promise<void> {
  const session = await requireSession();
  const existing = await prisma.rendezVousSante.findFirst({
    where: { id: rdvId, tenantId: session.tenantId },
  });
  if (!existing) return;

  await prisma.rendezVousSante.delete({ where: { id: rdvId } });

  revalidatePath("/sante");
  redirect(withToast("/sante", "Rendez-vous supprimé."));
}
