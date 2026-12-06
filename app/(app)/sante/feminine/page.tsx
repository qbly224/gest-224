import Link from "next/link";
import { redirect } from "next/navigation";
import { getTranslations, getLocale } from "next-intl/server";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { dechiffrerOptionnel } from "@/lib/crypto-sensible";
import { formatDate } from "@/lib/format";
import { withToast } from "@/lib/toast";
import type { Locale } from "@/i18n/config";

export default async function SanteFemininePage() {
  const session = await requireSession();
  const t = await getTranslations("app.santeFeminine");
  const locale = (await getLocale()) as Locale;

  const tenant = await prisma.tenant.findUniqueOrThrow({
    where: { id: session.tenantId },
    select: { santeFeminineActivee: true },
  });
  if (!tenant.santeFeminineActivee) {
    redirect(withToast("/sante", "Activez d'abord le suivi de santé féminine."));
  }

  const suivis = await prisma.suiviCycle.findMany({
    where: { tenantId: session.tenantId },
    orderBy: { dateDebut: "desc" },
  });

  return (
    <div>
      <p className="font-sans text-xs text-encre/70">
        <Link href="/sante" className="underline">
          {t("retourSante")}
        </Link>
      </p>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-titre text-2xl text-encre">{t("titre")}</h1>
        <Link
          href="/sante/feminine/nouveau"
          className="rounded-sm bg-encre px-4 py-2 font-sans text-sm font-medium text-ivoire hover:bg-encre-light"
        >
          {t("nouveauBouton")}
        </Link>
      </div>
      <p className="mt-2 font-sans text-xs text-encre/70">{t("confidentialite")}</p>

      {suivis.length === 0 ? (
        <p className="mt-8 font-sans text-sm text-encre/75">{t("emptyDefault")}</p>
      ) : (
        <ul className="mt-6 divide-y divide-encre/10">
          {suivis.map((suivi) => {
            const symptomes = dechiffrerOptionnel(suivi.symptomes);
            return (
              <li key={suivi.id} className="py-3">
                <Link href={`/sante/feminine/${suivi.id}`} className="font-sans text-sm text-encre hover:underline">
                  {formatDate(suivi.dateDebut, locale, { dateStyle: "long" })}
                  {suivi.dateFin && ` – ${formatDate(suivi.dateFin, locale, { dateStyle: "long" })}`}
                </Link>
                <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs text-encre/60">
                  {suivi.intensite && <span>{t(`intensite${suivi.intensite.charAt(0).toUpperCase()}${suivi.intensite.slice(1)}`)}</span>}
                  {symptomes && <span className="truncate">{symptomes}</span>}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
