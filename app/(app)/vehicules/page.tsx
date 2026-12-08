import Link from "next/link";
import { Car } from "lucide-react";
import { getTranslations, getLocale } from "next-intl/server";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/format";
import { EmptyState } from "@/components/ui/empty-state";
import type { Locale } from "@/i18n/config";

const JOURS_ALERTE = 30;

function BadgeEcheance({
  date,
  label,
  t,
}: {
  date: Date;
  label: string;
  t: (cle: string) => string;
}) {
  const joursRestants = Math.floor((date.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
  const niveau = joursRestants < 0 ? "expiree" : joursRestants <= JOURS_ALERTE ? "bientot" : "ajour";

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-sans text-[11px] ${
        niveau === "expiree"
          ? "bg-red-50 text-red-700"
          : niveau === "bientot"
            ? "bg-accentAssociation-soft text-accentAssociation"
            : "bg-accentEntreprise-soft text-accentEntreprise"
      }`}
    >
      {label} ·{" "}
      {t(niveau === "expiree" ? "echeanceExpiree" : niveau === "bientot" ? "echeanceBientot" : "echeanceAJour")}
    </span>
  );
}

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
        <EmptyState icon={Car} titre={t("emptyDefault")} description={t("emptyConseil")} />
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {vehicules.map((vehicule) => (
            <Link
              key={vehicule.id}
              href={`/vehicules/${vehicule.id}`}
              className="rounded-sm border border-encre/15 bg-surface p-4 shadow-sm hover:border-encre/30"
            >
              <p className="font-titre text-base text-encre">
                {vehicule.marque} {vehicule.modele}
              </p>
              <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 font-sans text-xs text-encre/70">
                {vehicule.immatriculation && <span>{vehicule.immatriculation}</span>}
                {vehicule.kilometrage !== null && <span>{vehicule.kilometrage} km</span>}
              </div>
              <div className="mt-2 flex flex-wrap gap-2">
                {vehicule.dateAssurance && (
                  <BadgeEcheance date={vehicule.dateAssurance} label={t("dateAssurance")} t={t} />
                )}
                {vehicule.dateControleTechnique && (
                  <BadgeEcheance
                    date={vehicule.dateControleTechnique}
                    label={t("controleTechniqueCourt")}
                    t={t}
                  />
                )}
              </div>
              {(vehicule.dateAssurance || vehicule.dateControleTechnique) && (
                <div className="mt-1.5 flex flex-wrap gap-x-4 font-mono text-[11px] text-encre/50">
                  {vehicule.dateAssurance && (
                    <span>{formatDate(vehicule.dateAssurance, locale, { dateStyle: "long" })}</span>
                  )}
                  {vehicule.dateControleTechnique && (
                    <span>{formatDate(vehicule.dateControleTechnique, locale, { dateStyle: "long" })}</span>
                  )}
                </div>
              )}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
