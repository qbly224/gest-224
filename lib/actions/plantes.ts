"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { planteSchema } from "@/lib/validation/plante";
import { withToast } from "@/lib/toast";
import type { ActionState } from "@/lib/actions/types";

function parsePlanteForm(formData: FormData) {
  return planteSchema.safeParse({
    nom: formData.get("nom"),
    espece: formData.get("espece") || undefined,
    emplacement: formData.get("emplacement") || undefined,
    frequenceArrosageJours: formData.get("frequenceArrosageJours") || undefined,
    dernierArrosage: formData.get("dernierArrosage") || undefined,
    derniereTaille: formData.get("derniereTaille") || undefined,
    notes: formData.get("notes") || undefined,
  });
}

export async function createPlante(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const session = await requireSession();
  const parsed = parsePlanteForm(formData);
  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors };
  }
  const data = parsed.data;

  await prisma.plantePersonnelle.create({
    data: {
      tenantId: session.tenantId,
      nom: data.nom,
      espece: data.espece || null,
      emplacement: data.emplacement || null,
      frequenceArrosageJours: data.frequenceArrosageJours ?? null,
      dernierArrosage: data.dernierArrosage ? new Date(data.dernierArrosage) : null,
      derniereTaille: data.derniereTaille ? new Date(data.derniereTaille) : null,
      notes: data.notes || null,
    },
  });

  revalidatePath("/jardinage");
  redirect(withToast("/jardinage", "Plante enregistrée."));
}

export async function updatePlante(
  planteId: string,
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const session = await requireSession();
  const parsed = parsePlanteForm(formData);
  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors };
  }
  const data = parsed.data;

  const existing = await prisma.plantePersonnelle.findFirst({
    where: { id: planteId, tenantId: session.tenantId },
  });
  if (!existing) {
    return { error: "Plante introuvable." };
  }

  await prisma.plantePersonnelle.update({
    where: { id: planteId },
    data: {
      nom: data.nom,
      espece: data.espece || null,
      emplacement: data.emplacement || null,
      frequenceArrosageJours: data.frequenceArrosageJours ?? null,
      dernierArrosage: data.dernierArrosage ? new Date(data.dernierArrosage) : null,
      derniereTaille: data.derniereTaille ? new Date(data.derniereTaille) : null,
      notes: data.notes || null,
    },
  });

  revalidatePath("/jardinage");
  revalidatePath(`/jardinage/${planteId}`);
  redirect(withToast("/jardinage", "Plante modifiée."));
}

/**
 * Transforme en geste explicite la suggestion "plante à arroser" du
 * tableau de bord (cf. lib/suggestions-jardinage.ts) : un clic met à jour
 * la date du dernier arrosage à aujourd'hui, sans changer les autres
 * champs de la plante.
 */
export async function arroserPlanteAujourdhui(planteId: string): Promise<void> {
  const session = await requireSession();
  const existing = await prisma.plantePersonnelle.findFirst({
    where: { id: planteId, tenantId: session.tenantId },
  });
  if (!existing) {
    redirect(withToast("/tableau-de-bord", "Plante introuvable."));
  }

  await prisma.plantePersonnelle.update({
    where: { id: planteId },
    data: { dernierArrosage: new Date() },
  });

  revalidatePath("/tableau-de-bord");
  revalidatePath("/jardinage");
  redirect(withToast("/tableau-de-bord", "Plante marquée comme arrosée."));
}

export async function supprimerPlante(planteId: string): Promise<void> {
  const session = await requireSession();
  const existing = await prisma.plantePersonnelle.findFirst({
    where: { id: planteId, tenantId: session.tenantId },
  });
  if (!existing) return;

  await prisma.plantePersonnelle.delete({ where: { id: planteId } });

  revalidatePath("/jardinage");
  redirect(withToast("/jardinage", "Plante supprimée."));
}
