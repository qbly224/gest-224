import Link from "next/link";
import { getTranslations, getLocale } from "next-intl/server";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatDate, formatEuros } from "@/lib/format";
import type { Locale } from "@/i18n/config";

export default async function VoyagesPage() {
  const session = await requireSession();
  const t = await getTranslations("app.voyages");
  const locale = (await getLocale()) as Locale;

  const voyages = await prisma.voyagePersonnel.findMany({
    where: { tenantId: session.tenantId },
    orderBy: [{ dateDebut: "asc" }, { createdAt: "desc" }],
  });

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-titre text-2xl text-encre">{t("titre")}</h1>
        <Link
          href="/voyages/nouveau"
          className="rounded-sm bg-encre px-4 py-2 font-sans text-sm font-medium text-ivoire hover:bg-encre-light"
        >
          {t("nouveauBouton")}
        </Link>
      </div>

      {voyages.length === 0 ? (
        <p className="mt-8 font-sans text-sm text-encre/75">{t("emptyDefault")}</p>
      ) : (
        <ul className="mt-6 divide-y divide-encre/10">
          {voyages.map((voyage) => (
            <li key={voyage.id} className="py-4">
              <Link
                href={`/voyages/${voyage.id}`}
                className="font-titre text-base text-encre hover:underline"
              >
                {voyage.destination}
              </Link>
              <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 font-sans text-xs text-encre/70">
                {voyage.dateDebut && (
                  <span className="font-mono">{formatDate(voyage.dateDebut, locale, { dateStyle: "long" })}</span>
                )}
                {voyage.budget !== null && (
                  <span className="font-mono">{formatEuros(Number(voyage.budget), locale)}</span>
                )}
                <span>
                  {t(
                    `statut${voyage.statut
                      .split("_")
                      .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
                      .join("")}`
                  )}
                </span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
