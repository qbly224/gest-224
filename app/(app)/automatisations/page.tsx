import Link from "next/link";
import { Zap } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { basculerActifAutomatisation, creerModeleAutomatisations } from "@/lib/actions/automatisations";
import { EmptyState } from "@/components/ui/empty-state";

export default async function AutomatisationsPage() {
  const session = await requireSession();
  const t = await getTranslations("app.automatisations");

  const automatisations = await prisma.automatisationPersonnelle.findMany({
    where: { tenantId: session.tenantId },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-titre text-2xl text-encre">{t("titre")}</h1>
        <Link
          href="/automatisations/nouveau"
          className="rounded-sm bg-encre px-4 py-2 font-sans text-sm font-medium text-ivoire hover:bg-encre-light"
        >
          {t("nouveauBouton")}
        </Link>
      </div>

      {automatisations.length === 0 ? (
        <EmptyState
          icon={Zap}
          titre={t("emptyDefault")}
          description={t("explication")}
          secondaryActionForm={creerModeleAutomatisations}
          secondaryActionLabel={t("partirModele")}
        />
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {automatisations.map((automatisation) => (
            <div
              key={automatisation.id}
              className={`flex items-start gap-3 rounded-sm border p-4 shadow-sm ${
                automatisation.actif
                  ? "border-accentPersonnel/30 bg-accentPersonnel-soft"
                  : "border-encre/15 bg-surface"
              }`}
            >
              <div
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-sm ${
                  automatisation.actif ? "bg-accentPersonnel text-ivoire" : "bg-encre/10 text-encre/50"
                }`}
              >
                <Zap size={18} strokeWidth={1.75} />
              </div>
              <div className="min-w-0 flex-1">
                <Link
                  href={`/automatisations/${automatisation.id}`}
                  className="font-sans text-sm text-encre hover:underline"
                >
                  {automatisation.nom}
                </Link>
                <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs text-encre/60">
                  <span>{t(`declencheurs.${automatisation.declencheur}`)}</span>
                  <span>{t("joursAvantCourt", { nombre: automatisation.joursAvant })}</span>
                </div>
              </div>
              <form action={basculerActifAutomatisation.bind(null, automatisation.id)}>
                <button
                  type="submit"
                  aria-label={t("basculerActif")}
                  className={`relative h-5 w-9 shrink-0 rounded-full transition-colors ${
                    automatisation.actif ? "bg-accentPersonnel" : "bg-encre/20"
                  }`}
                >
                  <span
                    className={`absolute top-0.5 h-4 w-4 rounded-full bg-ivoire transition-all ${
                      automatisation.actif ? "left-[18px]" : "left-0.5"
                    }`}
                  />
                </button>
              </form>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
