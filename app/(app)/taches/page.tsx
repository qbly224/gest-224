import Link from "next/link";
import { getTranslations, getLocale } from "next-intl/server";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { basculerStatutTache } from "@/lib/actions/taches";
import { formatDate } from "@/lib/format";
import type { Locale } from "@/i18n/config";

export default async function TachesPage() {
  const session = await requireSession();
  const t = await getTranslations("app.taches");
  const locale = (await getLocale()) as Locale;

  const taches = await prisma.tache.findMany({
    where: { tenantId: session.tenantId },
    orderBy: [{ statut: "asc" }, { echeance: "asc" }],
  });

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-titre text-2xl text-encre">{t("titre")}</h1>
        <Link
          href="/taches/nouveau"
          className="rounded-sm bg-encre px-4 py-2 font-sans text-sm font-medium text-ivoire hover:bg-encre-light"
        >
          {t("nouveauBouton")}
        </Link>
      </div>

      {taches.length === 0 ? (
        <p className="mt-8 font-sans text-sm text-encre/75">{t("emptyDefault")}</p>
      ) : (
        <ul className="mt-6 divide-y divide-encre/10">
          {taches.map((tache) => (
            <li key={tache.id} className="flex items-start gap-3 py-4">
              <form action={basculerStatutTache.bind(null, tache.id)} className="pt-1">
                <button
                  type="submit"
                  aria-label={t("basculerStatut")}
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-sm border ${
                    tache.statut === "terminee"
                      ? "border-encre bg-encre text-ivoire"
                      : "border-encre/40"
                  }`}
                >
                  {tache.statut === "terminee" && "✓"}
                </button>
              </form>
              <div className="min-w-0 flex-1">
                <Link
                  href={`/taches/${tache.id}`}
                  className={`font-titre text-base hover:underline ${
                    tache.statut === "terminee" ? "text-encre/50 line-through" : "text-encre"
                  }`}
                >
                  {tache.titre}
                </Link>
                <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 font-sans text-xs text-encre/70">
                  {tache.echeance && (
                    <span className="font-mono">{formatDate(tache.echeance, locale, { dateStyle: "long" })}</span>
                  )}
                  <span>{t(`priorite${tache.priorite === "basse" ? "Basse" : tache.priorite === "haute" ? "Haute" : "Normale"}`)}</span>
                  {tache.statut === "en_cours" && <span>{t("statutEnCours")}</span>}
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
