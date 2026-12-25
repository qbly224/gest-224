"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { getTranslations } from "next-intl/server";
import type { TypeCompte } from "@prisma/client";
import { exigerProprietaire } from "@/lib/automatisations/acces";
import { DECLENCHEURS, trouverDeclencheur } from "@/lib/automatisations/declencheurs";
import { prisma } from "@/lib/prisma";
import { automatisationSchema } from "@/lib/validation/automatisation";
import { withToast } from "@/lib/toast";
import type { ActionState } from "@/lib/actions/types";

function lireFormulaire(typeCompte: TypeCompte, formData: FormData) {
  const parsed = automatisationSchema.safeParse({
    nom: formData.get("nom"),
    declencheur: formData.get("declencheur"),
    joursAvant: formData.get("joursAvant") ?? 1,
    prevenirConcernes: formData.get("prevenirConcernes") === "on",
  });
  if (!parsed.success) {
    return { erreur: { fieldErrors: parsed.error.flatten().fieldErrors } };
  }
  const declencheur = trouverDeclencheur(typeCompte, parsed.data.declencheur);
  if (!declencheur) {
    return { erreur: { fieldErrors: { declencheur: ["Déclencheur inconnu."] } } };
  }
  // "0 jour après" manquerait ce qui est créé après le passage du matin.
  if (declencheur.sens === "apres" && parsed.data.joursAvant < 1) {
    return { erreur: { fieldErrors: { joursAvant: ["Indiquez au moins 1 jour."] } } };
  }
  return {
    data: {
      nom: parsed.data.nom,
      declencheur: declencheur.cle,
      joursAvant: parsed.data.joursAvant,
      prevenirConcernes: Boolean(declencheur.peutPrevenir) && parsed.data.prevenirConcernes,
    },
  };
}

export async function createAutomatisation(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const session = await exigerProprietaire();
  const { data, erreur } = lireFormulaire(session.typeCompte, formData);
  if (!data) return erreur;

  await prisma.automatisationPersonnelle.create({
    data: { tenantId: session.tenantId, ...data },
  });

  revalidatePath("/automatisations");
  redirect(withToast("/automatisations", "Automatisation enregistrée."));
}

export async function updateAutomatisation(
  automatisationId: string,
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const session = await exigerProprietaire();
  const { data, erreur } = lireFormulaire(session.typeCompte, formData);
  if (!data) return erreur;

  const existing = await prisma.automatisationPersonnelle.findFirst({
    where: { id: automatisationId, tenantId: session.tenantId },
  });
  if (!existing) {
    return { error: "Automatisation introuvable." };
  }

  await prisma.automatisationPersonnelle.update({ where: { id: automatisationId }, data });

  revalidatePath("/automatisations");
  revalidatePath(`/automatisations/${automatisationId}`);
  redirect(withToast("/automatisations", "Automatisation modifiée."));
}

export async function supprimerAutomatisation(automatisationId: string): Promise<void> {
  const session = await exigerProprietaire();
  const existing = await prisma.automatisationPersonnelle.findFirst({
    where: { id: automatisationId, tenantId: session.tenantId },
  });
  if (!existing) return;

  await prisma.automatisationPersonnelle.delete({ where: { id: automatisationId } });

  revalidatePath("/automatisations");
  redirect(withToast("/automatisations", "Automatisation supprimée."));
}

// Modèle de démarrage (bouton "Partir d'un modèle" sur l'écran vide) : une
// règle par déclencheur, qui ne prévient que le propriétaire.
export async function creerModeleAutomatisations(): Promise<void> {
  const session = await exigerProprietaire();
  const t = await getTranslations("app.automatisations");

  const existantes = await prisma.automatisationPersonnelle.count({ where: { tenantId: session.tenantId } });
  if (existantes === 0) {
    await prisma.automatisationPersonnelle.createMany({
      data: DECLENCHEURS[session.typeCompte].map((d) => ({
        tenantId: session.tenantId,
        nom: t(`modeles.${d.cle}`),
        declencheur: d.cle,
        joursAvant: d.joursModele,
      })),
    });
  }

  revalidatePath("/automatisations");
  redirect(withToast("/automatisations", "Automatisations modèles créées."));
}

export async function basculerActifAutomatisation(automatisationId: string): Promise<void> {
  const session = await exigerProprietaire();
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
