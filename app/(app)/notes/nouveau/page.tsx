import { getTranslations } from "next-intl/server";
import { requireSession } from "@/lib/auth";
import { createNotePersonnelle } from "@/lib/actions/notes-personnelles";
import { NoteForm } from "@/components/notes/note-form";

export default async function NouvelleNotePage() {
  await requireSession();
  const t = await getTranslations("app.notes");
  return (
    <div>
      <h1 className="font-titre text-2xl text-encre">{t("nouveauTitre")}</h1>
      <NoteForm action={createNotePersonnelle} />
    </div>
  );
}
