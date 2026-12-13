"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/auth";
import { personneArbreSchema } from "@/lib/validation/personne-arbre";
import { withToast } from "@/lib/toast";
import type { ActionState } from "@/lib/actions/types";

const TYPES_PHOTO_AUTORISES = new Set(["image/png", "image/jpeg", "image/webp"]);
const TAILLE_PHOTO_MAX_OCTETS = 5 * 1024 * 1024;

function parsePersonneForm(formData: FormData) {
  return personneArbreSchema.safeParse({
    prenom: formData.get("prenom"),
    nom: formData.get("nom") || undefined,
    dateNaissance: formData.get("dateNaissance") || undefined,
    dateDeces: formData.get("dateDeces") || undefined,
    notes: formData.get("notes") || undefined,
  });
}

type PhotoExtraite = { typeMime: string; tailleOctets: number; contenu: Uint8Array<ArrayBuffer> } | null;

async function extrairePhoto(
  formData: FormData
): Promise<{ ok: true; photo: PhotoExtraite } | { ok: false; erreur: string }> {
  const fichier = formData.get("photo");
  if (!(fichier instanceof File) || fichier.size === 0) {
    return { ok: true, photo: null };
  }
  if (!TYPES_PHOTO_AUTORISES.has(fichier.type)) {
    return { ok: false, erreur: "Format de photo non supporté (PNG, JPEG ou WebP uniquement)." };
  }
  if (fichier.size > TAILLE_PHOTO_MAX_OCTETS) {
    return { ok: false, erreur: "La photo dépasse la taille maximale de 5 Mo." };
  }
  const contenu = new Uint8Array(await fichier.arrayBuffer());
  return { ok: true, photo: { typeMime: fichier.type, tailleOctets: fichier.size, contenu } };
}

export async function creerRacineArbre(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const session = await requireSession();

  const racineExistante = await prisma.personneArbre.findFirst({
    where: { tenantId: session.tenantId, estMoi: true },
    select: { id: true },
  });
  if (racineExistante) {
    return { error: "Votre fiche existe déjà dans l'arbre." };
  }

  const parsed = parsePersonneForm(formData);
  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors };
  }
  const data = parsed.data;

  const photoExtraite = await extrairePhoto(formData);
  if (!photoExtraite.ok) {
    return { error: photoExtraite.erreur };
  }

  await prisma.personneArbre.create({
    data: {
      tenantId: session.tenantId,
      prenom: data.prenom,
      nom: data.nom || "",
      estMoi: true,
      dateNaissance: data.dateNaissance ? new Date(data.dateNaissance) : null,
      dateDeces: data.dateDeces ? new Date(data.dateDeces) : null,
      notes: data.notes || null,
      ...(photoExtraite.photo && {
        photoTypeMime: photoExtraite.photo.typeMime,
        photoTailleOctets: photoExtraite.photo.tailleOctets,
        photoContenu: photoExtraite.photo.contenu,
      }),
    },
  });

  revalidatePath("/arbre-genealogique");
  redirect(withToast("/arbre-genealogique", "Votre fiche a été créée."));
}

export async function ajouterParentArbre(
  enfantId: string,
  role: "pere" | "mere",
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const session = await requireSession();

  const enfant = await prisma.personneArbre.findFirst({
    where: { id: enfantId, tenantId: session.tenantId },
    select: { id: true, pereId: true, mereId: true },
  });
  if (!enfant) {
    return { error: "Personne introuvable." };
  }
  if ((role === "pere" && enfant.pereId) || (role === "mere" && enfant.mereId)) {
    return { error: "Cette personne est déjà renseignée." };
  }

  const parsed = parsePersonneForm(formData);
  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors };
  }
  const data = parsed.data;

  const photoExtraite = await extrairePhoto(formData);
  if (!photoExtraite.ok) {
    return { error: photoExtraite.erreur };
  }

  await prisma.$transaction(async (tx) => {
    const nouvellePersonne = await tx.personneArbre.create({
      data: {
        tenantId: session.tenantId,
        prenom: data.prenom,
        nom: data.nom || "",
        dateNaissance: data.dateNaissance ? new Date(data.dateNaissance) : null,
        dateDeces: data.dateDeces ? new Date(data.dateDeces) : null,
        notes: data.notes || null,
        ...(photoExtraite.photo && {
          photoTypeMime: photoExtraite.photo.typeMime,
          photoTailleOctets: photoExtraite.photo.tailleOctets,
          photoContenu: photoExtraite.photo.contenu,
        }),
      },
    });
    await tx.personneArbre.update({
      where: { id: enfantId },
      data: role === "pere" ? { pereId: nouvellePersonne.id } : { mereId: nouvellePersonne.id },
    });
  });

  revalidatePath("/arbre-genealogique");
  redirect(withToast("/arbre-genealogique", "Personne ajoutée à l'arbre."));
}

export async function modifierPersonneArbre(
  personneId: string,
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const session = await requireSession();

  const existante = await prisma.personneArbre.findFirst({
    where: { id: personneId, tenantId: session.tenantId },
    select: { id: true },
  });
  if (!existante) {
    return { error: "Personne introuvable." };
  }

  const parsed = parsePersonneForm(formData);
  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors };
  }
  const data = parsed.data;

  const photoExtraite = await extrairePhoto(formData);
  if (!photoExtraite.ok) {
    return { error: photoExtraite.erreur };
  }

  await prisma.personneArbre.update({
    where: { id: personneId },
    data: {
      prenom: data.prenom,
      nom: data.nom || "",
      dateNaissance: data.dateNaissance ? new Date(data.dateNaissance) : null,
      dateDeces: data.dateDeces ? new Date(data.dateDeces) : null,
      notes: data.notes || null,
      ...(photoExtraite.photo && {
        photoTypeMime: photoExtraite.photo.typeMime,
        photoTailleOctets: photoExtraite.photo.tailleOctets,
        photoContenu: photoExtraite.photo.contenu,
      }),
    },
  });

  revalidatePath("/arbre-genealogique");
  revalidatePath(`/arbre-genealogique/${personneId}/modifier`);
  return { success: true };
}

export async function supprimerPersonneArbre(personneId: string): Promise<void> {
  const session = await requireSession();
  const existante = await prisma.personneArbre.findFirst({
    where: { id: personneId, tenantId: session.tenantId },
  });
  if (!existante) return;

  await prisma.personneArbre.delete({ where: { id: personneId } });

  revalidatePath("/arbre-genealogique");
  redirect(withToast("/arbre-genealogique", "Personne supprimée de l'arbre."));
}
