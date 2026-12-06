import Link from "next/link";
import { getTranslations, getLocale } from "next-intl/server";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { activerSanteFeminine, desactiverSanteFeminine } from "@/lib/actions/suivi-cycle";
import { formatDate } from "@/lib/format";
import type { Locale } from "@/i18n/config";

export default async function SantePage() {
  const session = await requireSession();
  const t = await getTranslations("app.sante");
  const tFeminine = await getTranslations("app.santeFeminine");
  const locale = (await getLocale()) as Locale;

  const [tenant, aVenir, passes] = await Promise.all([
    prisma.tenant.findUniqueOrThrow({
      where: { id: session.tenantId },
      select: { santeFeminineActivee: true },
    }),
    prisma.rendezVousSante.findMany({
      where: { tenantId: session.tenantId, date: { gte: new Date() } },
      orderBy: { date: "asc" },
    }),
    prisma.rendezVousSante.findMany({
      where: { tenantId: session.tenantId, date: { lt: new Date() } },
      orderBy: { date: "desc" },
      take: 10,
    }),
  ]);

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-titre text-2xl text-encre">{t("titre")}</h1>
        <Link
          href="/sante/nouveau"
          className="rounded-sm bg-encre px-4 py-2 font-sans text-sm font-medium text-ivoire hover:bg-encre-light"
        >
          {t("nouveauBouton")}
        </Link>
      </div>

      <h2 className="mt-8 font-titre text-lg text-encre">{t("aVenir")}</h2>
      {aVenir.length === 0 ? (
        <p className="mt-3 font-sans text-sm text-encre/75">{t("emptyDefault")}</p>
      ) : (
        <ul className="mt-3 divide-y divide-encre/10">
          {aVenir.map((rdv) => (
            <li key={rdv.id} className="py-3">
              <Link href={`/sante/${rdv.id}`} className="font-sans text-sm text-encre hover:underline">
                {rdv.motif}
              </Link>
              <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs text-encre/60">
                <span>{formatDate(rdv.date, locale, { dateStyle: "long", timeStyle: "short" })}</span>
                {rdv.professionnel && <span>{rdv.professionnel}</span>}
              </div>
            </li>
          ))}
        </ul>
      )}

      {passes.length > 0 && (
        <>
          <h2 className="mt-10 font-titre text-lg text-encre">{t("passes")}</h2>
          <ul className="mt-3 divide-y divide-encre/10">
            {passes.map((rdv) => (
              <li key={rdv.id} className="py-3">
                <Link href={`/sante/${rdv.id}`} className="font-sans text-sm text-encre/80 hover:underline">
                  {rdv.motif}
                </Link>
                <span className="ml-2 font-mono text-xs text-encre/60">
                  {formatDate(rdv.date, locale, { dateStyle: "long" })}
                </span>
              </li>
            ))}
          </ul>
        </>
      )}

      <div className="mt-10 rounded-sm border border-encre/15 bg-white/50 p-4">
        <h2 className="font-titre text-base text-encre">{tFeminine("titre")}</h2>
        {tenant.santeFeminineActivee ? (
          <>
            <p className="mt-1 font-sans text-sm text-encre/70">{tFeminine("confidentialite")}</p>
            <div className="mt-3 flex flex-wrap items-center gap-4">
              <Link href="/sante/feminine" className="font-sans text-sm text-encre underline">
                {tFeminine("ouvrir")}
              </Link>
              <form action={desactiverSanteFeminine}>
                <button type="submit" className="font-sans text-xs text-encre/60 hover:text-encre hover:underline">
                  {tFeminine("desactiver")}
                </button>
              </form>
            </div>
          </>
        ) : (
          <>
            <p className="mt-1 font-sans text-sm text-encre/70">{tFeminine("descriptionActivation")}</p>
            <form action={activerSanteFeminine} className="mt-3">
              <button
                type="submit"
                className="rounded-sm border border-encre/30 px-4 py-2 font-sans text-sm text-encre hover:bg-encre/5"
              >
                {tFeminine("activer")}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
