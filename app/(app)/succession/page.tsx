import Link from "next/link";
import { getTranslations, getLocale } from "next-intl/server";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatEuros } from "@/lib/format";
import type { Locale } from "@/i18n/config";

export default async function SuccessionPage() {
  const session = await requireSession();
  const t = await getTranslations("app.succession");
  const locale = (await getLocale()) as Locale;

  const [biens, personnes] = await Promise.all([
    prisma.bienSuccession.findMany({
      where: { tenantId: session.tenantId },
      include: { documentPersonnel: { select: { titre: true } } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.personneConfianceSuccession.findMany({
      where: { tenantId: session.tenantId },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  return (
    <div>
      <h1 className="font-titre text-2xl text-encre">{t("titre")}</h1>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-titre text-lg text-encre">{t("biens")}</h2>
        <Link
          href="/succession/nouveau"
          className="rounded-sm bg-encre px-4 py-2 font-sans text-sm font-medium text-ivoire hover:bg-encre-light"
        >
          {t("nouveauBienBouton")}
        </Link>
      </div>

      {biens.length === 0 ? (
        <p className="mt-4 font-sans text-sm text-encre/75">{t("emptyBiens")}</p>
      ) : (
        <ul className="mt-4 divide-y divide-encre/10">
          {biens.map((bien) => (
            <li key={bien.id} className="flex items-center justify-between gap-3 py-4">
              <div>
                <Link
                  href={`/succession/${bien.id}`}
                  className="font-titre text-base text-encre hover:underline"
                >
                  {bien.nom}
                </Link>
                {bien.documentPersonnel && (
                  <div className="mt-1 font-sans text-xs text-encre/70">
                    {t("documentCourt")} {bien.documentPersonnel.titre}
                  </div>
                )}
              </div>
              {bien.valeurEstimee !== null && (
                <span className="font-mono text-sm text-encre">
                  {formatEuros(Number(bien.valeurEstimee), locale)}
                </span>
              )}
            </li>
          ))}
        </ul>
      )}

      <div className="mt-10 flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-titre text-lg text-encre">{t("personnesConfiance")}</h2>
        <Link
          href="/succession/personnes/nouveau"
          className="rounded-sm bg-encre px-4 py-2 font-sans text-sm font-medium text-ivoire hover:bg-encre-light"
        >
          {t("nouvellePersonneBouton")}
        </Link>
      </div>

      {personnes.length === 0 ? (
        <p className="mt-4 font-sans text-sm text-encre/75">{t("emptyPersonnes")}</p>
      ) : (
        <ul className="mt-4 divide-y divide-encre/10">
          {personnes.map((personne) => (
            <li key={personne.id} className="py-4">
              <Link
                href={`/succession/personnes/${personne.id}`}
                className="font-titre text-base text-encre hover:underline"
              >
                {personne.nom}
              </Link>
              <div className="mt-1 font-sans text-xs text-encre/70">{t(`roles.${personne.role}`)}</div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
