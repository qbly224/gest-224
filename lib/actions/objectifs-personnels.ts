"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { objectifPersonnelSchema } from "@/lib/validation/objectif-personnel";
import { withToast } from "@/lib/toast";
import type { ActionState } from "@/lib/actions/types";

function parseObjectifForm(formData: FormData) {
  return objectifPersonnelSchema.safeParse({
    titre: formData.get("titre"),
    description: formData.get("description") || undefined,
    echeance: formData.get("echeance") || undefined,
    statut: formData.get("statut") || "en_cours",
    progression: formData.get("progression") || 0,
  });
}

export async function createObjectifPersonnel(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const session = await requireSession();
  const parsed = parseObjectifForm(formData);
  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors };
  }
  const data = parsed.data;

  await prisma.objectifPersonnel.create({
    data: {
      tenantId: session.tenantId,
      titre: data.titre,
      description: data.description || null,
      echeance: data.echeance ? new Date(data.echeance) : null,
      statut: data.statut,
      progression: data.progression,
    },
  });

  revalidatePath("/objectifs");
  redirect(withToast("/objectifs", "Objectif enregistré."));
}

export async function updateObjectifPersonnel(
  objectifId: string,
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const session = await requireSession();
  const parsed = parseObjectifForm(formData);
  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors };
  }
  const data = parsed.data;

  const existing = await prisma.objectifPersonnel.findFirst({
    where: { id: objectifId, tenantId: session.tenantId },
  });
  if (!existing) {
    return { error: "Objectif introuvable." };
  }

  await prisma.objectifPersonnel.update({
    where: { id: objectifId },
    data: {
      titre: data.titre,
      description: data.description || null,
      echeance: data.echeance ? new Date(data.echeance) : null,
      statut: data.statut,
      progression: data.progression,
    },
  });

  revalidatePath("/objectifs");
  revalidatePath(`/objectifs/${objectifId}`);
  redirect(withToast("/objectifs", "Objectif modifié."));
}

const MODELE_OBJECTIFS = [
  "Économiser 1 000 € cette année",
  "Faire du sport 3 fois par semaine",
  "Lire 12 livres cette année",
];

// Modèle de démarrage (bouton "Partir d'un modèle" sur l'écran vide).
export async function creerModeleObjectifs(): Promise<void> {
  const session = await requireSession();

  await prisma.objectifPersonnel.createMany({
    data: MODELE_OBJECTIFS.map((titre) => ({
      tenantId: session.tenantId,
      titre,
      statut: "en_cours" as const,
      progression: 0,
    })),
  });

  revalidatePath("/objectifs");
  redirect(withToast("/objectifs", "Objectifs modèles créés."));
}

// Déplacement d'une carte entre colonnes du Kanban (/objectifs) : passer en
// "atteint" fixe la progression à 100%, en revenir à "en_cours" la laisse
// inchangée (on ne force pas à 0, l'utilisateur garde sa progression saisie).
export async function changerStatutObjectifPersonnel(
  objectifId: string,
  statut: "en_cours" | "atteint" | "abandonne"
): Promise<void> {
  const session = await requireSession();
  const existing = await prisma.objectifPersonnel.findFirst({
    where: { id: objectifId, tenantId: session.tenantId },
  });
  if (!existing) return;

  await prisma.objectifPersonnel.update({
    where: { id: objectifId },
    data: {
      statut,
      progression: statut === "atteint" ? 100 : existing.progression,
    },
  });

  revalidatePath("/objectifs");
}

export async function supprimerObjectifPersonnel(objectifId: string): Promise<void> {
  const session = await requireSession();
  const existing = await prisma.objectifPersonnel.findFirst({
    where: { id: objectifId, tenantId: session.tenantId },
  });
  if (!existing) return;

  await prisma.objectifPersonnel.delete({ where: { id: objectifId } });

  revalidatePath("/objectifs");
  redirect(withToast("/objectifs", "Objectif supprimé."));
}
