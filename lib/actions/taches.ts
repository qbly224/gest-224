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
  redirect(withToast("/taches", "Tâche modifiée."));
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

const MODELE_TACHES = [
  "Explorer le calendrier et programmer un premier événement",
  "Ajouter un premier objectif",
  "Renseigner vos dépenses du mois",
  "Compléter votre profil (espace Mon compte)",
];

// Modèle de démarrage (bouton "Partir d'un modèle" sur l'écran vide) :
// quelques tâches de prise en main, à cocher ou supprimer normalement.
export async function creerModeleTaches(): Promise<void> {
  const session = await requireSession();

  await prisma.tache.createMany({
    data: MODELE_TACHES.map((titre) => ({
      tenantId: session.tenantId,
      titre,
      priorite: "normale" as const,
      statut: "a_faire" as const,
    })),
  });

  revalidatePath("/taches");
  redirect(withToast("/taches", "Tâches modèles créées."));
}

// Déplacement d'une carte entre colonnes du Kanban (/taches).
export async function changerStatutTache(
  tacheId: string,
  statut: "a_faire" | "en_cours" | "terminee"
): Promise<void> {
  const session = await requireSession();
  const existing = await prisma.tache.findFirst({
    where: { id: tacheId, tenantId: session.tenantId },
  });
  if (!existing) return;

  await prisma.tache.update({ where: { id: tacheId }, data: { statut } });

  revalidatePath("/taches");
}

// Action du bouton "Replanifier à demain" sur la suggestion de tâches en
// retard/sans échéance du tableau de bord (cf. lib/suggestions-taches.ts) -
// un geste explicite par tâche, jamais un déplacement automatique en masse.
export async function replanifierTacheADemain(tacheId: string): Promise<void> {
  const session = await requireSession();
  const existing = await prisma.tache.findFirst({
    where: { id: tacheId, tenantId: session.tenantId },
  });
  if (!existing) return;

  const demain = new Date();
  demain.setDate(demain.getDate() + 1);
  demain.setHours(0, 0, 0, 0);

  await prisma.tache.update({ where: { id: tacheId }, data: { echeance: demain } });

  revalidatePath("/tableau-de-bord");
  revalidatePath("/taches");
  redirect(withToast("/tableau-de-bord", "Tâche replanifiée à demain."));
}
