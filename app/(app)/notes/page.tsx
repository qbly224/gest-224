import Link from "next/link";
import { Pin, StickyNote } from "lucide-react";
import { getTranslations, getLocale } from "next-intl/server";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { basculerEpingleNote } from "@/lib/actions/notes-personnelles";
import { formatDate } from "@/lib/format";
import { EmptyState } from "@/components/ui/empty-state";
import type { Locale } from "@/i18n/config";

export default async function NotesPage() {
  const session = await requireSession();
  const t = await getTranslations("app.notes");
  const locale = (await getLocale()) as Locale;

  const notes = await prisma.notePersonnelle.findMany({
    where: { tenantId: session.tenantId },
    orderBy: [{ epinglee: "desc" }, { updatedAt: "desc" }],
  });

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-titre text-2xl text-encre">{t("titre")}</h1>
        <Link
          href="/notes/nouveau"
          className="rounded-sm bg-encre px-4 py-2 font-sans text-sm font-medium text-ivoire hover:bg-encre-light"
        >
          {t("nouveauBouton")}
        </Link>
      </div>

      {notes.length === 0 ? (
        <EmptyState icon={StickyNote} titre={t("emptyDefault")} description={t("emptyConseil")} />
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {notes.map((note) => (
            <div
              key={note.id}
              className={`flex flex-col rounded-sm border p-4 shadow-sm ${
                note.epinglee
                  ? "border-accentAssociation/30 bg-accentAssociation-soft"
                  : "border-encre/15 bg-surface"
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <Link
                  href={`/notes/${note.id}`}
                  className="font-titre text-base text-encre hover:underline"
                >
                  {note.titre}
                </Link>
                <form action={basculerEpingleNote.bind(null, note.id)}>
                  <button
                    type="submit"
                    aria-label={t("epingler")}
                    className={note.epinglee ? "text-encre" : "text-encre/40 hover:text-encre/70"}
                  >
                    <Pin size={15} strokeWidth={1.75} fill={note.epinglee ? "currentColor" : "none"} />
                  </button>
                </form>
              </div>
              <p className="mt-2 flex-1 font-sans text-sm text-encre/75 line-clamp-4 whitespace-pre-line">
                {note.contenu}
              </p>
              <p className="mt-3 font-mono text-xs text-encre/60">
                {formatDate(note.updatedAt, locale, { dateStyle: "long" })}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
