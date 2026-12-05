import Link from "next/link";
import { getTranslations, getLocale } from "next-intl/server";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatDate, formatEuros } from "@/lib/format";
import type { Locale } from "@/i18n/config";

export default async function AchatsPage() {
  const session = await requireSession();
  const t = await getTranslations("app.achats");
  const locale = (await getLocale()) as Locale;

  const [souhaites, possedes] = await Promise.all([
    prisma.objetPersonnel.findMany({
      where: { tenantId: session.tenantId, statut: "souhaite" },
      orderBy: { createdAt: "desc" },
    }),
    prisma.objetPersonnel.findMany({
      where: { tenantId: session.tenantId, statut: "achete" },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-titre text-2xl text-encre">{t("titre")}</h1>
        <Link
          href="/achats/nouveau"
          className="rounded-sm bg-encre px-4 py-2 font-sans text-sm font-medium text-ivoire hover:bg-encre-light"
        >
          {t("nouveauBouton")}
        </Link>
      </div>

      <h2 className="mt-8 font-titre text-lg text-encre">{t("listeSouhaits")}</h2>
      {souhaites.length === 0 ? (
        <p className="mt-3 font-sans text-sm text-encre/75">{t("emptySouhaits")}</p>
      ) : (
        <ul className="mt-3 divide-y divide-encre/10">
          {souhaites.map((objet) => (
            <li key={objet.id} className="flex items-center justify-between gap-3 py-3">
              <Link href={`/achats/${objet.id}`} className="font-sans text-sm text-encre hover:underline">
                {objet.nom}
              </Link>
              {objet.prix !== null && (
                <span className="font-mono text-xs text-encre/70">{formatEuros(Number(objet.prix), locale)}</span>
              )}
            </li>
          ))}
        </ul>
      )}

      <h2 className="mt-10 font-titre text-lg text-encre">{t("inventaire")}</h2>
      {possedes.length === 0 ? (
        <p className="mt-3 font-sans text-sm text-encre/75">{t("emptyInventaire")}</p>
      ) : (
        <ul className="mt-3 divide-y divide-encre/10">
          {possedes.map((objet) => (
            <li key={objet.id} className="py-3">
              <Link href={`/achats/${objet.id}`} className="font-sans text-sm text-encre hover:underline">
                {objet.nom}
              </Link>
              <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs text-encre/60">
                {objet.dateAchat && <span>{formatDate(objet.dateAchat, locale, { dateStyle: "long" })}</span>}
                {objet.finGarantie && (
                  <span>{t("garantieJusqua")} {formatDate(objet.finGarantie, locale, { dateStyle: "long" })}</span>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
