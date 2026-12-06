import Link from "next/link";
import { getTranslations, getLocale } from "next-intl/server";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/format";
import type { Locale } from "@/i18n/config";

export default async function JardinagePage() {
  const session = await requireSession();
  const t = await getTranslations("app.jardinage");
  const locale = (await getLocale()) as Locale;

  const plantes = await prisma.plantePersonnelle.findMany({
    where: { tenantId: session.tenantId },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-titre text-2xl text-encre">{t("titre")}</h1>
        <Link
          href="/jardinage/nouveau"
          className="rounded-sm bg-encre px-4 py-2 font-sans text-sm font-medium text-ivoire hover:bg-encre-light"
        >
          {t("nouveauBouton")}
        </Link>
      </div>

      {plantes.length === 0 ? (
        <p className="mt-8 font-sans text-sm text-encre/75">{t("emptyDefault")}</p>
      ) : (
        <ul className="mt-6 divide-y divide-encre/10">
          {plantes.map((plante) => (
            <li key={plante.id} className="py-4">
              <Link
                href={`/jardinage/${plante.id}`}
                className="font-titre text-base text-encre hover:underline"
              >
                {plante.nom}
              </Link>
              <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 font-sans text-xs text-encre/70">
                {plante.espece && <span>{plante.espece}</span>}
                {plante.emplacement && <span>{plante.emplacement}</span>}
                {plante.dernierArrosage && (
                  <span className="font-mono">
                    {t("dernierArrosageCourt")}{" "}
                    {formatDate(plante.dernierArrosage, locale, { dateStyle: "long" })}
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
