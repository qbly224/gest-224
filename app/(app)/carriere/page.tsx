import Link from "next/link";
import { getTranslations, getLocale } from "next-intl/server";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/format";
import type { Locale } from "@/i18n/config";

export default async function CarrierePage() {
  const session = await requireSession();
  const t = await getTranslations("app.carriere");
  const locale = (await getLocale()) as Locale;

  const etapes = await prisma.etapeParcours.findMany({
    where: { tenantId: session.tenantId },
    orderBy: [{ dateDebut: "desc" }, { createdAt: "desc" }],
  });

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-titre text-2xl text-encre">{t("titre")}</h1>
        <Link
          href="/carriere/nouveau"
          className="rounded-sm bg-encre px-4 py-2 font-sans text-sm font-medium text-ivoire hover:bg-encre-light"
        >
          {t("nouveauBouton")}
        </Link>
      </div>

      {etapes.length === 0 ? (
        <p className="mt-8 font-sans text-sm text-encre/75">{t("emptyDefault")}</p>
      ) : (
        <ul className="mt-6 divide-y divide-encre/10">
          {etapes.map((etape) => (
            <li key={etape.id} className="py-4">
              <Link
                href={`/carriere/${etape.id}`}
                className="font-titre text-base text-encre hover:underline"
              >
                {etape.titre}
              </Link>
              <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 font-sans text-xs text-encre/70">
                <span>
                  {t(
                    etape.type === "emploi"
                      ? "typeEmploi"
                      : etape.type === "formation"
                        ? "typeFormation"
                        : "typeCertification"
                  )}
                </span>
                {etape.organisation && <span>{etape.organisation}</span>}
                {etape.dateDebut && (
                  <span className="font-mono">
                    {formatDate(etape.dateDebut, locale, { dateStyle: "long" })}
                    {etape.dateFin ? ` – ${formatDate(etape.dateFin, locale, { dateStyle: "long" })}` : ` – ${t("enCours")}`}
                  </span>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
