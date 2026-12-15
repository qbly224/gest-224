"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { notePersonnelleSchema } from "@/lib/validation/note-personnelle";
import { withToast } from "@/lib/toast";
import type { ActionState } from "@/lib/actions/types";

function parseNoteForm(formData: FormData) {
  return notePersonnelleSchema.safeParse({
    titre: formData.get("titre"),
    contenu: formData.get("contenu"),
    epinglee: formData.get("epinglee") === "on",
  });
}

export async function createNotePersonnelle(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const session = await requireSession();
  const parsed = parseNoteForm(formData);
  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors };
  }
  const data = parsed.data;

  await prisma.notePersonnelle.create({
    data: {
      tenantId: session.tenantId,
      titre: data.titre,
      contenu: data.contenu,
      epinglee: data.epinglee,
    },
  });

  revalidatePath("/notes");
  redirect(withToast("/notes", "Note enregistrée."));
}

export async function updateNotePersonnelle(
  noteId: string,
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const session = await requireSession();
  const parsed = parseNoteForm(formData);
  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors };
  }
  const data = parsed.data;

  const existing = await prisma.notePersonnelle.findFirst({
    where: { id: noteId, tenantId: session.tenantId },
  });
  if (!existing) {
    return { error: "Note introuvable." };
  }

  await prisma.notePersonnelle.update({
    where: { id: noteId },
    data: {
      titre: data.titre,
      contenu: data.contenu,
      epinglee: data.epinglee,
    },
  });

  revalidatePath("/notes");
  revalidatePath(`/notes/${noteId}`);
  redirect(withToast("/notes", "Note modifiée."));
}

export async function supprimerNotePersonnelle(noteId: string): Promise<void> {
  const session = await requireSession();
  const existing = await prisma.notePersonnelle.findFirst({
    where: { id: noteId, tenantId: session.tenantId },
  });
  if (!existing) return;

  await prisma.notePersonnelle.delete({ where: { id: noteId } });

  revalidatePath("/notes");
  redirect(withToast("/notes", "Note supprimée."));
}

// Bascule rapide depuis la liste, sans passer par le formulaire complet.
export async function basculerEpingleNote(noteId: string): Promise<void> {
  const session = await requireSession();
  const existing = await prisma.notePersonnelle.findFirst({
    where: { id: noteId, tenantId: session.tenantId },
  });
  if (!existing) return;

  await prisma.notePersonnelle.update({
    where: { id: noteId },
    data: { epinglee: !existing.epinglee },
  });

  revalidatePath("/notes");
}
