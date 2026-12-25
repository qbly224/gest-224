"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { membreSchema } from "@/lib/validation/membre";
import { withToast } from "@/lib/toast";
import { peutAcceder, MESSAGE_ACCES_REFUSE } from "@/lib/permissions";
import type { ActionState } from "@/lib/actions/types";
import { creerMembre } from "@/lib/metier/creer";

function parseMembreForm(formData: FormData) {
  return membreSchema.safeParse({
    civilite: formData.get("civilite") || undefined,
    prenom: formData.get("prenom"),
    nom: formData.get("nom"),
    email: formData.get("email") || undefined,
    telephone: formData.get("telephone") || undefined,
    adresseLigne1: formData.get("adresseLigne1") || undefined,
    adresseLigne2: formData.get("adresseLigne2") || undefined,
    codePostal: formData.get("codePostal") || undefined,
    ville: formData.get("ville") || undefined,
    pays: formData.get("pays") || "France",
    dateAdhesion: formData.get("dateAdhesion"),
    role: formData.get("role"),
    statut: formData.get("statut"),
    notes: formData.get("notes") || undefined,
  });
}

export async function createMembre(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const session = await requireSession();
  if (!peutAcceder(session.role, "membres")) {
    return { error: MESSAGE_ACCES_REFUSE };
  }
  const parsed = parseMembreForm(formData);
  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors };
  }
  const resultat = await creerMembre(session, parsed.data);
  if ("echec" in resultat) return resultat.echec;

  revalidatePath("/membres");
  redirect(withToast(`/membres/${resultat.id}`, "Membre enregistré."));
}

export async function updateMembre(
  membreId: string,
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const session = await requireSession();
  if (!peutAcceder(session.role, "membres")) {
    return { error: MESSAGE_ACCES_REFUSE };
  }
  const parsed = parseMembreForm(formData);
  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors };
  }
  const data = parsed.data;

  const existing = await prisma.membre.findFirst({
    where: { id: membreId, tenantId: session.tenantId },
  });
  if (!existing) {
    return { error: "Membre introuvable." };
  }

  await prisma.membre.update({
    where: { id: membreId },
    data: {
      civilite: data.civilite || null,
      prenom: data.prenom,
      nom: data.nom,
      email: data.email || null,
      telephone: data.telephone || null,
      adresseLigne1: data.adresseLigne1 || null,
      adresseLigne2: data.adresseLigne2 || null,
      codePostal: data.codePostal || null,
      ville: data.ville || null,
      pays: data.pays || "France",
      dateAdhesion: new Date(data.dateAdhesion),
      role: data.role,
      statut: data.statut,
      notes: data.notes || null,
    },
  });

  revalidatePath("/membres");
  revalidatePath(`/membres/${membreId}`);
  redirect(withToast(`/membres/${membreId}`, "Membre modifié."));
}

export async function toggleMembreActif(membreId: string): Promise<void> {
  const session = await requireSession();
  if (!peutAcceder(session.role, "membres")) return;

  const existing = await prisma.membre.findFirst({
    where: { id: membreId, tenantId: session.tenantId },
  });
  if (!existing) return;

  await prisma.membre.update({
    where: { id: membreId },
    data: { actif: !existing.actif },
  });

  revalidatePath("/membres");
  revalidatePath(`/membres/${membreId}`);
  redirect(withToast("/membres", existing.actif ? "Membre désactivé." : "Membre réactivé."));
}
