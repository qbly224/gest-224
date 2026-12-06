import Link from "next/link";
import { getTranslations, getLocale } from "next-intl/server";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatEuros } from "@/lib/format";
import type { Locale } from "@/i18n/config";

export default async function PatrimoinePage() {
  const session = await requireSession();
  const t = await getTranslations("app.patrimoine");
  const locale = (await getLocale()) as Locale;

  const actifs = await prisma.actifPatrimonial.findMany({
    where: { tenantId: session.tenantId },
    orderBy: { createdAt: "desc" },
  });

  const total = actifs.reduce((somme, actif) => somme + Number(actif.valeurActuelle ?? 0), 0);

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-titre text-2xl text-encre">{t("titre")}</h1>
        <Link
          href="/patrimoine/nouveau"
          className="rounded-sm bg-encre px-4 py-2 font-sans text-sm font-medium text-ivoire hover:bg-encre-light"
        >
          {t("nouveauBouton")}
        </Link>
      </div>

      {actifs.length > 0 && (
        <p className="mt-4 font-sans text-sm text-encre/75">
          {t("totalEstime")} <span className="font-mono text-encre">{formatEuros(total, locale)}</span>
        </p>
      )}

      {actifs.length === 0 ? (
        <p className="mt-8 font-sans text-sm text-encre/75">{t("emptyDefault")}</p>
      ) : (
        <ul className="mt-6 divide-y divide-encre/10">
          {actifs.map((actif) => (
            <li key={actif.id} className="flex items-center justify-between gap-3 py-4">
              <div>
                <Link
                  href={`/patrimoine/${actif.id}`}
                  className="font-titre text-base text-encre hover:underline"
                >
                  {actif.nom}
                </Link>
                <div className="mt-1 font-sans text-xs text-encre/70">{t(`types.${actif.type}`)}</div>
              </div>
              {actif.valeurActuelle !== null && (
                <span className="font-mono text-sm text-encre">
                  {formatEuros(Number(actif.valeurActuelle), locale)}
                </span>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
