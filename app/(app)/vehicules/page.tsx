import Link from "next/link";
import { getTranslations, getLocale } from "next-intl/server";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/format";
import type { Locale } from "@/i18n/config";

export default async function VehiculesPage() {
  const session = await requireSession();
  const t = await getTranslations("app.vehicules");
  const locale = (await getLocale()) as Locale;

  const vehicules = await prisma.vehiculePersonnel.findMany({
    where: { tenantId: session.tenantId },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-titre text-2xl text-encre">{t("titre")}</h1>
        <Link
          href="/vehicules/nouveau"
          className="rounded-sm bg-encre px-4 py-2 font-sans text-sm font-medium text-ivoire hover:bg-encre-light"
        >
          {t("nouveauBouton")}
        </Link>
      </div>

      {vehicules.length === 0 ? (
        <p className="mt-8 font-sans text-sm text-encre/75">{t("emptyDefault")}</p>
      ) : (
        <ul className="mt-6 divide-y divide-encre/10">
          {vehicules.map((vehicule) => (
            <li key={vehicule.id} className="py-4">
              <Link
                href={`/vehicules/${vehicule.id}`}
                className="font-titre text-base text-encre hover:underline"
              >
                {vehicule.marque} {vehicule.modele}
              </Link>
              <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 font-sans text-xs text-encre/70">
                {vehicule.immatriculation && <span>{vehicule.immatriculation}</span>}
                {vehicule.kilometrage !== null && <span>{vehicule.kilometrage} km</span>}
                {vehicule.dateControleTechnique && (
                  <span className="font-mono">
                    {t("controleTechniqueCourt")}{" "}
                    {formatDate(vehicule.dateControleTechnique, locale, { dateStyle: "long" })}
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
