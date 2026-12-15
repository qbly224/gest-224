"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { automatisationSchema } from "@/lib/validation/automatisation";
import { withToast } from "@/lib/toast";
import type { ActionState } from "@/lib/actions/types";

function parseAutomatisationForm(formData: FormData) {
  return automatisationSchema.safeParse({
    nom: formData.get("nom"),
    declencheur: formData.get("declencheur") || "echeance_tache",
    joursAvant: formData.get("joursAvant") || 1,
  });
}

export async function createAutomatisation(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const session = await requireSession();
  const parsed = parseAutomatisationForm(formData);
  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors };
  }
  const data = parsed.data;

  await prisma.automatisationPersonnelle.create({
    data: {
      tenantId: session.tenantId,
      nom: data.nom,
      declencheur: data.declencheur,
      joursAvant: data.joursAvant,
    },
  });

  revalidatePath("/automatisations");
  redirect(withToast("/automatisations", "Automatisation enregistrée."));
}

export async function updateAutomatisation(
  automatisationId: string,
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const session = await requireSession();
  const parsed = parseAutomatisationForm(formData);
  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors };
  }
  const data = parsed.data;

  const existing = await prisma.automatisationPersonnelle.findFirst({
    where: { id: automatisationId, tenantId: session.tenantId },
  });
  if (!existing) {
    return { error: "Automatisation introuvable." };
  }

  await prisma.automatisationPersonnelle.update({
    where: { id: automatisationId },
    data: {
      nom: data.nom,
      declencheur: data.declencheur,
      joursAvant: data.joursAvant,
    },
  });

  revalidatePath("/automatisations");
  revalidatePath(`/automatisations/${automatisationId}`);
  redirect(withToast("/automatisations", "Automatisation modifiée."));
}

export async function supprimerAutomatisation(automatisationId: string): Promise<void> {
  const session = await requireSession();
  const existing = await prisma.automatisationPersonnelle.findFirst({
    where: { id: automatisationId, tenantId: session.tenantId },
  });
  if (!existing) return;

  await prisma.automatisationPersonnelle.delete({ where: { id: automatisationId } });

  revalidatePath("/automatisations");
  redirect(withToast("/automatisations", "Automatisation supprimée."));
}

const MODELE_AUTOMATISATIONS: {
  nom: string;
  declencheur: "echeance_tache" | "echeance_objectif" | "assurance_vehicule" | "controle_technique_vehicule" | "depart_voyage";
  joursAvant: number;
}[] = [
  { nom: "Rappel avant une échéance de tâche", declencheur: "echeance_tache", joursAvant: 1 },
  { nom: "Rappel avant l'échéance d'un objectif", declencheur: "echeance_objectif", joursAvant: 3 },
  { nom: "Rappel avant l'échéance de l'assurance véhicule", declencheur: "assurance_vehicule", joursAvant: 15 },
  { nom: "Rappel avant le contrôle technique", declencheur: "controle_technique_vehicule", joursAvant: 15 },
  { nom: "Rappel avant un départ en voyage", declencheur: "depart_voyage", joursAvant: 3 },
];

// Modèle de démarrage (bouton "Partir d'un modèle" sur l'écran vide) :
// quelques rappels courants, désactivables ou supprimables individuellement.
export async function creerModeleAutomatisations(): Promise<void> {
  const session = await requireSession();

  await prisma.automatisationPersonnelle.createMany({
    data: MODELE_AUTOMATISATIONS.map((modele) => ({
      tenantId: session.tenantId,
      nom: modele.nom,
      declencheur: modele.declencheur,
      joursAvant: modele.joursAvant,
    })),
  });

  revalidatePath("/automatisations");
  redirect(withToast("/automatisations", "Automatisations modèles créées."));
}

export async function basculerActifAutomatisation(automatisationId: string): Promise<void> {
  const session = await requireSession();
  const existing = await prisma.automatisationPersonnelle.findFirst({
    where: { id: automatisationId, tenantId: session.tenantId },
  });
  if (!existing) return;

  await prisma.automatisationPersonnelle.update({
    where: { id: automatisationId },
    data: { actif: !existing.actif },
  });

  revalidatePath("/automatisations");
}
