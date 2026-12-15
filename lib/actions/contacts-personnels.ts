"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { contactPersonnelSchema } from "@/lib/validation/contact-personnel";
import { withToast } from "@/lib/toast";
import type { ActionState } from "@/lib/actions/types";

function parseContactForm(formData: FormData) {
  return contactPersonnelSchema.safeParse({
    prenom: formData.get("prenom"),
    nom: formData.get("nom") || undefined,
    relation: formData.get("relation") || "ami",
    email: formData.get("email") || undefined,
    telephone: formData.get("telephone") || undefined,
    dateAnniversaire: formData.get("dateAnniversaire") || undefined,
    notes: formData.get("notes") || undefined,
  });
}

export async function createContactPersonnel(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const session = await requireSession();
  const parsed = parseContactForm(formData);
  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors };
  }
  const data = parsed.data;

  await prisma.contactPersonnel.create({
    data: {
      tenantId: session.tenantId,
      prenom: data.prenom,
      nom: data.nom || null,
      relation: data.relation,
      email: data.email || null,
      telephone: data.telephone || null,
      dateAnniversaire: data.dateAnniversaire ? new Date(data.dateAnniversaire) : null,
      notes: data.notes || null,
    },
  });

  revalidatePath("/contacts");
  redirect(withToast("/contacts", "Contact enregistré."));
}

export async function updateContactPersonnel(
  contactId: string,
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const session = await requireSession();
  const parsed = parseContactForm(formData);
  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors };
  }
  const data = parsed.data;

  const existing = await prisma.contactPersonnel.findFirst({
    where: { id: contactId, tenantId: session.tenantId },
  });
  if (!existing) {
    return { error: "Contact introuvable." };
  }

  await prisma.contactPersonnel.update({
    where: { id: contactId },
    data: {
      prenom: data.prenom,
      nom: data.nom || null,
      relation: data.relation,
      email: data.email || null,
      telephone: data.telephone || null,
      dateAnniversaire: data.dateAnniversaire ? new Date(data.dateAnniversaire) : null,
      notes: data.notes || null,
    },
  });

  revalidatePath("/contacts");
  revalidatePath(`/contacts/${contactId}`);
  redirect(withToast("/contacts", "Contact modifié."));
}

export async function supprimerContactPersonnel(contactId: string): Promise<void> {
  const session = await requireSession();
  const existing = await prisma.contactPersonnel.findFirst({
    where: { id: contactId, tenantId: session.tenantId },
  });
  if (!existing) return;

  await prisma.contactPersonnel.delete({ where: { id: contactId } });

  revalidatePath("/contacts");
  redirect(withToast("/contacts", "Contact supprimé."));
}
