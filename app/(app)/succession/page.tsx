import Link from "next/link";
import { Scale, FileSignature, Users, User, ScrollText } from "lucide-react";
import { getTranslations, getLocale } from "next-intl/server";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatEuros } from "@/lib/format";
import { EmptyState } from "@/components/ui/empty-state";
import type { Locale } from "@/i18n/config";
import type { RoleConfianceSuccession } from "@prisma/client";

const ICONES_PAR_ROLE: Record<RoleConfianceSuccession, typeof Scale> = {
  notaire: Scale,
  executeur_testamentaire: FileSignature,
  heritier: Users,
  autre: User,
};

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

      {biens.length === 0 && personnes.length === 0 ? (
        <EmptyState icon={ScrollText} titre={t("emptyDefault")} description={t("emptyConseil")} />
      ) : (
        <>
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
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {biens.map((bien) => (
                <Link
                  key={bien.id}
                  href={`/succession/${bien.id}`}
                  className="flex flex-col rounded-sm border border-encre/15 bg-surface p-4 shadow-sm hover:border-encre/30"
                >
                  <p className="font-sans text-sm text-encre">{bien.nom}</p>
                  {bien.documentPersonnel && (
                    <p className="mt-1 font-sans text-xs text-encre/70">
                      {t("documentCourt")} {bien.documentPersonnel.titre}
                    </p>
                  )}
                  {bien.valeurEstimee !== null && (
                    <p className="mt-2 font-mono text-sm text-encre">
                      {formatEuros(Number(bien.valeurEstimee), locale)}
                    </p>
                  )}
                </Link>
              ))}
            </div>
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
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {personnes.map((personne) => {
                const Icone = ICONES_PAR_ROLE[personne.role];
                return (
                  <Link
                    key={personne.id}
                    href={`/succession/personnes/${personne.id}`}
                    className="flex items-center gap-3 rounded-sm border border-encre/15 bg-surface p-4 shadow-sm hover:border-encre/30"
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-sm bg-accentPersonnel-soft text-accentPersonnel">
                      <Icone size={18} strokeWidth={1.75} />
                    </div>
                    <div>
                      <p className="font-sans text-sm text-encre">{personne.nom}</p>
                      <p className="font-sans text-xs text-encre/70">{t(`roles.${personne.role}`)}</p>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
}
