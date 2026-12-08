import Link from "next/link";
import { Droplets, Sprout } from "lucide-react";
import { getTranslations, getLocale } from "next-intl/server";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/format";
import { EmptyState } from "@/components/ui/empty-state";
import type { Locale } from "@/i18n/config";
import type { PlantePersonnelle } from "@prisma/client";

function BadgeArrosage({ plante, t }: { plante: PlantePersonnelle; t: (cle: string) => string }) {
  if (!plante.dernierArrosage || !plante.frequenceArrosageJours) return null;
  const joursDepuis = Math.floor((Date.now() - plante.dernierArrosage.getTime()) / (1000 * 60 * 60 * 24));
  const joursRestants = plante.frequenceArrosageJours - joursDepuis;
  const niveau = joursRestants <= 0 ? "retard" : joursRestants <= 1 ? "bientot" : "ajour";

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-sans text-[11px] ${
        niveau === "retard"
          ? "bg-red-50 text-red-700"
          : niveau === "bientot"
            ? "bg-accentAssociation-soft text-accentAssociation"
            : "bg-accentEntreprise-soft text-accentEntreprise"
      }`}
    >
      <Droplets size={11} strokeWidth={1.75} />
      {t(niveau === "retard" ? "arrosageEnRetard" : niveau === "bientot" ? "arrosageBientot" : "arrosageAJour")}
    </span>
  );
}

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
        <EmptyState icon={Sprout} titre={t("emptyDefault")} description={t("emptyConseil")} />
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {plantes.map((plante) => (
            <Link
              key={plante.id}
              href={`/jardinage/${plante.id}`}
              className="flex flex-col rounded-sm border border-encre/15 bg-surface p-4 shadow-sm hover:border-encre/30"
            >
              <p className="font-sans text-sm text-encre">{plante.nom}</p>
              <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 font-sans text-xs text-encre/70">
                {plante.espece && <span>{plante.espece}</span>}
                {plante.emplacement && <span>{plante.emplacement}</span>}
              </div>
              {plante.dernierArrosage && (
                <p className="mt-1 font-mono text-[11px] text-encre/50">
                  {t("dernierArrosageCourt")} {formatDate(plante.dernierArrosage, locale, { dateStyle: "long" })}
                </p>
              )}
              <div className="mt-2">
                <BadgeArrosage plante={plante} t={t} />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
