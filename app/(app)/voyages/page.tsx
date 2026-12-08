import Link from "next/link";
import { MapPin, CheckCircle2, Plane } from "lucide-react";
import { getTranslations, getLocale } from "next-intl/server";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatDate, formatEuros } from "@/lib/format";
import { EmptyState } from "@/components/ui/empty-state";
import type { Locale } from "@/i18n/config";
import type { VoyagePersonnel } from "@prisma/client";

function CarteVoyage({
  voyage,
  locale,
  t,
}: {
  voyage: VoyagePersonnel;
  locale: Locale;
  t: (cle: string) => string;
}) {
  return (
    <Link
      href={`/voyages/${voyage.id}`}
      className="flex w-56 shrink-0 flex-col rounded-sm border border-encre/15 bg-surface p-4 shadow-sm hover:border-encre/30"
    >
      <p className="truncate font-titre text-base text-encre" title={voyage.destination}>
        {voyage.destination}
      </p>
      <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 font-sans text-xs text-encre/70">
        {voyage.dateDebut && (
          <span className="font-mono">{formatDate(voyage.dateDebut, locale, { dateStyle: "long" })}</span>
        )}
        {voyage.budget !== null && (
          <span className="font-mono">{formatEuros(Number(voyage.budget), locale)}</span>
        )}
      </div>
      <span
        className={`mt-2 inline-block w-fit rounded-full px-2 py-0.5 font-sans text-[11px] ${
          voyage.statut === "termine"
            ? "bg-accentEntreprise-soft text-accentEntreprise"
            : voyage.statut === "en_cours"
              ? "bg-accentPersonnel-soft text-accentPersonnel"
              : "bg-encre/10 text-encre/60"
        }`}
      >
        {t(
          `statut${voyage.statut
            .split("_")
            .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
            .join("")}`
        )}
      </span>
    </Link>
  );
}

export default async function VoyagesPage() {
  const session = await requireSession();
  const t = await getTranslations("app.voyages");
  const locale = (await getLocale()) as Locale;

  const voyages = await prisma.voyagePersonnel.findMany({
    where: { tenantId: session.tenantId },
    orderBy: [{ dateDebut: "asc" }, { createdAt: "desc" }],
  });

  const visites = voyages.filter((v) => v.statut === "termine");
  const envie = voyages.filter((v) => v.statut !== "termine");

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-titre text-2xl text-encre">{t("titre")}</h1>
        <Link
          href="/voyages/nouveau"
          className="rounded-sm bg-encre px-4 py-2 font-sans text-sm font-medium text-ivoire hover:bg-encre-light"
        >
          {t("nouveauBouton")}
        </Link>
      </div>

      {voyages.length === 0 ? (
        <EmptyState icon={Plane} titre={t("emptyDefault")} description={t("emptyConseil")} />
      ) : (
        <div className="mt-8 space-y-8">
          {envie.length > 0 && (
            <div>
              <h2 className="flex items-center gap-2 font-titre text-lg text-encre">
                <MapPin size={18} strokeWidth={1.75} className="text-accentPersonnel" />
                {t("sectionEnvie")}
              </h2>
              <div className="mt-3 flex gap-3 overflow-x-auto pb-2">
                {envie.map((voyage) => (
                  <CarteVoyage key={voyage.id} voyage={voyage} locale={locale} t={t} />
                ))}
              </div>
            </div>
          )}

          {visites.length > 0 && (
            <div>
              <h2 className="flex items-center gap-2 font-titre text-lg text-encre">
                <CheckCircle2 size={18} strokeWidth={1.75} className="text-accentEntreprise" />
                {t("sectionVisites")}
              </h2>
              <div className="mt-3 flex gap-3 overflow-x-auto pb-2">
                {visites.map((voyage) => (
                  <CarteVoyage key={voyage.id} voyage={voyage} locale={locale} t={t} />
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
