import Link from "next/link";
import { MapPin } from "lucide-react";
import { getTranslations, getLocale } from "next-intl/server";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/format";
import type { Locale } from "@/i18n/config";

export default async function CalendrierPage() {
  const session = await requireSession();
  const t = await getTranslations("app.calendrier");
  const locale = (await getLocale()) as Locale;

  const [evenementsAVenir, evenementsPasses] = await Promise.all([
    prisma.evenementPersonnel.findMany({
      where: { tenantId: session.tenantId, debut: { gte: new Date() } },
      orderBy: { debut: "asc" },
    }),
    prisma.evenementPersonnel.findMany({
      where: { tenantId: session.tenantId, debut: { lt: new Date() } },
      orderBy: { debut: "desc" },
      take: 10,
    }),
  ]);

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-titre text-2xl text-encre">{t("titre")}</h1>
        <Link
          href="/calendrier/nouveau"
          className="rounded-sm bg-encre px-4 py-2 font-sans text-sm font-medium text-ivoire hover:bg-encre-light"
        >
          {t("nouveauBouton")}
        </Link>
      </div>

      <h2 className="mt-8 font-titre text-lg text-encre">{t("aVenir")}</h2>
      {evenementsAVenir.length === 0 ? (
        <p className="mt-3 font-sans text-sm text-encre/75">{t("emptyDefault")}</p>
      ) : (
        <ul className="mt-3 divide-y divide-encre/10">
          {evenementsAVenir.map((evenement) => (
            <li key={evenement.id} className="py-4">
              <Link
                href={`/calendrier/${evenement.id}`}
                className="font-titre text-base text-encre hover:underline"
              >
                {evenement.titre}
              </Link>
              <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 font-sans text-xs text-encre/70">
                <span className="font-mono">
                  {formatDate(evenement.debut, locale, { dateStyle: "long", timeStyle: "short" })}
                </span>
                {evenement.lieu && (
                  <span className="inline-flex items-center gap-1">
                    <MapPin size={13} strokeWidth={1.75} />
                    {evenement.lieu}
                  </span>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}

      {evenementsPasses.length > 0 && (
        <>
          <h2 className="mt-10 font-titre text-lg text-encre">{t("passes")}</h2>
          <ul className="mt-3 divide-y divide-encre/10">
            {evenementsPasses.map((evenement) => (
              <li key={evenement.id} className="py-3">
                <Link
                  href={`/calendrier/${evenement.id}`}
                  className="font-sans text-sm text-encre/80 hover:underline"
                >
                  {evenement.titre}
                </Link>
                <span className="ml-2 font-mono text-xs text-encre/60">
                  {formatDate(evenement.debut, locale, { dateStyle: "long" })}
                </span>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
