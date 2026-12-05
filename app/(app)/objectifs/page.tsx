import Link from "next/link";
import { getTranslations, getLocale } from "next-intl/server";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/format";
import type { Locale } from "@/i18n/config";

export default async function ObjectifsPage() {
  const session = await requireSession();
  const t = await getTranslations("app.objectifs");
  const locale = (await getLocale()) as Locale;

  const objectifs = await prisma.objectifPersonnel.findMany({
    where: { tenantId: session.tenantId },
    orderBy: [{ statut: "asc" }, { echeance: "asc" }],
  });

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-titre text-2xl text-encre">{t("titre")}</h1>
        <Link
          href="/objectifs/nouveau"
          className="rounded-sm bg-encre px-4 py-2 font-sans text-sm font-medium text-ivoire hover:bg-encre-light"
        >
          {t("nouveauBouton")}
        </Link>
      </div>

      {objectifs.length === 0 ? (
        <p className="mt-8 font-sans text-sm text-encre/75">{t("emptyDefault")}</p>
      ) : (
        <ul className="mt-6 space-y-4">
          {objectifs.map((objectif) => (
            <li key={objectif.id} className="rounded-sm border border-encre/20 bg-white/40 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Link
                  href={`/objectifs/${objectif.id}`}
                  className={`font-titre text-base hover:underline ${
                    objectif.statut === "abandonne" ? "text-encre/50 line-through" : "text-encre"
                  }`}
                >
                  {objectif.titre}
                </Link>
                <div className="flex items-center gap-3 font-sans text-xs text-encre/70">
                  {objectif.echeance && (
                    <span className="font-mono">{formatDate(objectif.echeance, locale, { dateStyle: "long" })}</span>
                  )}
                  <span>
                    {t(
                      objectif.statut === "atteint"
                        ? "statutAtteint"
                        : objectif.statut === "abandonne"
                          ? "statutAbandonne"
                          : "statutEnCours"
                    )}
                  </span>
                </div>
              </div>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-encre/10">
                <div
                  className="h-full rounded-full bg-encre"
                  style={{ width: `${objectif.progression}%` }}
                />
              </div>
              <p className="mt-1 font-mono text-xs text-encre/60">{objectif.progression}%</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
