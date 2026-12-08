import Link from "next/link";
import { Home, Building2, KeyRound, Box } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { EmptyState } from "@/components/ui/empty-state";
import type { LogementPersonnel, TypeLogement } from "@prisma/client";

const ICONES_PAR_TYPE: Record<TypeLogement, typeof Home> = {
  principale: Home,
  secondaire: Building2,
  locatif: KeyRound,
  autre: Box,
};

const ORDRE_TYPES: TypeLogement[] = ["principale", "secondaire", "locatif", "autre"];

export default async function LogementsPage() {
  const session = await requireSession();
  const t = await getTranslations("app.logements");

  const logements = await prisma.logementPersonnel.findMany({
    where: { tenantId: session.tenantId },
    orderBy: { createdAt: "desc" },
  });

  const parType = new Map<TypeLogement, LogementPersonnel[]>();
  for (const logement of logements) {
    parType.set(logement.type, [...(parType.get(logement.type) ?? []), logement]);
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-titre text-2xl text-encre">{t("titre")}</h1>
        <Link
          href="/logements/nouveau"
          className="rounded-sm bg-encre px-4 py-2 font-sans text-sm font-medium text-ivoire hover:bg-encre-light"
        >
          {t("nouveauBouton")}
        </Link>
      </div>

      {logements.length === 0 ? (
        <EmptyState icon={Home} titre={t("emptyDefault")} description={t("emptyConseil")} />
      ) : (
        <div className="mt-8 space-y-8">
          {ORDRE_TYPES.map((type) => {
            const items = parType.get(type) ?? [];
            if (items.length === 0) return null;
            const Icone = ICONES_PAR_TYPE[type];
            const cle = `type${type.charAt(0).toUpperCase()}${type.slice(1)}`;
            return (
              <div key={type}>
                <h2 className="font-titre text-lg text-encre">{t(cle)}</h2>
                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {items.map((logement) => (
                    <Link
                      key={logement.id}
                      href={`/logements/${logement.id}`}
                      className="flex items-start gap-3 rounded-sm border border-encre/15 bg-surface p-4 shadow-sm hover:border-encre/30"
                    >
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-sm bg-accentPersonnel-soft text-accentPersonnel">
                        <Icone size={20} strokeWidth={1.75} />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate font-sans text-sm text-encre">{logement.nom}</p>
                        {logement.adresse && (
                          <p className="truncate font-sans text-xs text-encre/60">{logement.adresse}</p>
                        )}
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
