"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { objetPersonnelSchema } from "@/lib/validation/objet-personnel";
import { withToast } from "@/lib/toast";
import type { ActionState } from "@/lib/actions/types";

function parseObjetForm(formData: FormData) {
  return objetPersonnelSchema.safeParse({
    nom: formData.get("nom"),
    statut: formData.get("statut") || "souhaite",
    prix: formData.get("prix") || undefined,
    dateAchat: formData.get("dateAchat") || undefined,
    finGarantie: formData.get("finGarantie") || undefined,
    notes: formData.get("notes") || undefined,
  });
}

export async function createObjetPersonnel(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const session = await requireSession();
  const parsed = parseObjetForm(formData);
  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors };
  }
  const data = parsed.data;

  await prisma.objetPersonnel.create({
    data: {
      tenantId: session.tenantId,
      nom: data.nom,
      statut: data.statut,
      prix: data.prix ?? null,
      dateAchat: data.dateAchat ? new Date(data.dateAchat) : null,
      finGarantie: data.finGarantie ? new Date(data.finGarantie) : null,
      notes: data.notes || null,
    },
  });

  revalidatePath("/achats");
  redirect(withToast("/achats", "Objet enregistré."));
}

export async function updateObjetPersonnel(
  objetId: string,
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const session = await requireSession();
  const parsed = parseObjetForm(formData);
  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors };
  }
  const data = parsed.data;

  const existing = await prisma.objetPersonnel.findFirst({
    where: { id: objetId, tenantId: session.tenantId },
  });
  if (!existing) {
    return { error: "Objet introuvable." };
  }

  await prisma.objetPersonnel.update({
    where: { id: objetId },
    data: {
      nom: data.nom,
      statut: data.statut,
      prix: data.prix ?? null,
      dateAchat: data.dateAchat ? new Date(data.dateAchat) : null,
      finGarantie: data.finGarantie ? new Date(data.finGarantie) : null,
      notes: data.notes || null,
    },
  });

  revalidatePath("/achats");
  revalidatePath(`/achats/${objetId}`);
  redirect(withToast("/achats", "Objet modifié."));
}

export async function supprimerObjetPersonnel(objetId: string): Promise<void> {
  const session = await requireSession();
  const existing = await prisma.objetPersonnel.findFirst({
    where: { id: objetId, tenantId: session.tenantId },
  });
  if (!existing) return;

  await prisma.objetPersonnel.delete({ where: { id: objetId } });

  revalidatePath("/achats");
  redirect(withToast("/achats", "Objet supprimé."));
}
