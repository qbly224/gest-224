import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { updateNotePersonnelle, supprimerNotePersonnelle } from "@/lib/actions/notes-personnelles";
import { NoteForm } from "@/components/notes/note-form";
import { BoutonSupprimer } from "@/components/forms/bouton-supprimer";

export default async function ModifierNotePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await requireSession();
  const t = await getTranslations("app.notes");

  const note = await prisma.notePersonnelle.findFirst({
    where: { id, tenantId: session.tenantId },
  });

  if (!note) {
    notFound();
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-titre text-2xl text-encre">{t("modifierTitre")}</h1>
        <form action={supprimerNotePersonnelle.bind(null, note.id)}>
          <BoutonSupprimer confirmMessage={t("confirmSuppression")} />
        </form>
      </div>
      <NoteForm note={note} action={updateNotePersonnelle.bind(null, note.id)} />
    </div>
  );
}
