"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { tacheSchema } from "@/lib/validation/tache";
import { withToast } from "@/lib/toast";
import type { ActionState } from "@/lib/actions/types";

function parseTacheForm(formData: FormData) {
  return tacheSchema.safeParse({
    titre: formData.get("titre"),
    description: formData.get("description") || undefined,
    echeance: formData.get("echeance") || undefined,
    priorite: formData.get("priorite") || "normale",
    statut: formData.get("statut") || "a_faire",
  });
}

export async function createTache(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const session = await requireSession();
  const parsed = parseTacheForm(formData);
  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors };
  }
  const data = parsed.data;

  await prisma.tache.create({
    data: {
      tenantId: session.tenantId,
      titre: data.titre,
      description: data.description || null,
      echeance: data.echeance ? new Date(data.echeance) : null,
      priorite: data.priorite,
      statut: data.statut,
    },
  });

  revalidatePath("/taches");
  redirect(withToast("/taches", "Tâche enregistrée."));
}

export async function updateTache(
  tacheId: string,
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const session = await requireSession();
  const parsed = parseTacheForm(formData);
  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors };
  }
  const data = parsed.data;

  const existing = await prisma.tache.findFirst({
    where: { id: tacheId, tenantId: session.tenantId },
  });
  if (!existing) {
    return { error: "Tâche introuvable." };
  }

  await prisma.tache.update({
    where: { id: tacheId },
    data: {
      titre: data.titre,
      description: data.description || null,
      echeance: data.echeance ? new Date(data.echeance) : null,
      priorite: data.priorite,
      statut: data.statut,
    },
  });

  revalidatePath("/taches");
  revalidatePath(`/taches/${tacheId}`);
  return { success: true };
}

export async function supprimerTache(tacheId: string): Promise<void> {
  const session = await requireSession();
  const existing = await prisma.tache.findFirst({
    where: { id: tacheId, tenantId: session.tenantId },
  });
  if (!existing) return;

  await prisma.tache.delete({ where: { id: tacheId } });

  revalidatePath("/taches");
  redirect(withToast("/taches", "Tâche supprimée."));
}

// Bascule rapide depuis la liste (case à cocher) : terminée <-> à faire,
// sans passer par le formulaire complet.
export async function basculerStatutTache(tacheId: string): Promise<void> {
  const session = await requireSession();
  const existing = await prisma.tache.findFirst({
    where: { id: tacheId, tenantId: session.tenantId },
  });
  if (!existing) return;

  await prisma.tache.update({
    where: { id: tacheId },
    data: { statut: existing.statut === "terminee" ? "a_faire" : "terminee" },
  });

  revalidatePath("/taches");
}
