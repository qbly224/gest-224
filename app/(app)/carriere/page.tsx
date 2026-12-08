import Link from "next/link";
import { Briefcase, GraduationCap, Award } from "lucide-react";
import { getTranslations, getLocale } from "next-intl/server";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/format";
import { EmptyState } from "@/components/ui/empty-state";
import type { Locale } from "@/i18n/config";
import type { TypeEtapeParcours } from "@prisma/client";

const ICONES_PAR_TYPE: Record<TypeEtapeParcours, typeof Briefcase> = {
  emploi: Briefcase,
  formation: GraduationCap,
  certification: Award,
};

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
        <EmptyState icon={Briefcase} titre={t("emptyDefault")} description={t("emptyConseil")} />
      ) : (
        <div className="mt-8 border-l border-encre/15 pl-6">
          {etapes.map((etape) => {
            const Icone = ICONES_PAR_TYPE[etape.type];
            const posteActuel = etape.type === "emploi" && !etape.dateFin;
            return (
              <div key={etape.id} className="relative pb-8 last:pb-0">
                <div
                  className={`absolute -left-[31px] flex h-7 w-7 items-center justify-center rounded-full ${
                    posteActuel
                      ? "bg-accentPersonnel text-ivoire"
                      : "bg-encre/10 text-encre/60"
                  }`}
                >
                  <Icone size={14} strokeWidth={1.75} />
                </div>
                <Link
                  href={`/carriere/${etape.id}`}
                  className="font-titre text-base text-encre hover:underline"
                >
                  {etape.titre}
                </Link>
                {posteActuel && (
                  <span className="ml-2 rounded-full bg-accentPersonnel-soft px-2 py-0.5 font-sans text-[11px] text-accentPersonnel">
                    {t("posteActuel")}
                  </span>
                )}
                <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 font-sans text-xs text-encre/70">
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
                      {etape.dateFin
                        ? ` – ${formatDate(etape.dateFin, locale, { dateStyle: "long" })}`
                        : ` – ${t("enCours")}`}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
