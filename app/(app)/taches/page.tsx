import Link from "next/link";
import { ChevronLeft, ChevronRight, ListChecks } from "lucide-react";
import { getTranslations, getLocale } from "next-intl/server";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { changerStatutTache, creerModeleTaches } from "@/lib/actions/taches";
import { EmptyState } from "@/components/ui/empty-state";
import { formatDate } from "@/lib/format";
import type { Locale } from "@/i18n/config";
import type { StatutTache } from "@prisma/client";

const COLONNES: { statut: StatutTache; cle: string }[] = [
  { statut: "a_faire", cle: "statutAFaire" },
  { statut: "en_cours", cle: "statutEnCours" },
  { statut: "terminee", cle: "statutTerminee" },
];

export default async function TachesPage() {
  const session = await requireSession();
  const t = await getTranslations("app.taches");
  const locale = (await getLocale()) as Locale;

  const taches = await prisma.tache.findMany({
    where: { tenantId: session.tenantId },
    orderBy: [{ priorite: "desc" }, { echeance: "asc" }],
  });

  const parColonne = new Map<StatutTache, typeof taches>();
  for (const colonne of COLONNES) parColonne.set(colonne.statut, []);
  for (const tache of taches) {
    parColonne.get(tache.statut)?.push(tache);
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-titre text-2xl text-encre">{t("titre")}</h1>
        <Link
          href="/taches/nouveau"
          className="rounded-sm bg-encre px-4 py-2 font-sans text-sm font-medium text-ivoire hover:bg-encre-light"
        >
          {t("nouveauBouton")}
        </Link>
      </div>

      {taches.length === 0 ? (
        <EmptyState
          icon={ListChecks}
          titre={t("emptyDefault")}
          description={t("emptyConseil")}
          secondaryActionForm={creerModeleTaches}
          secondaryActionLabel={t("partirModele")}
        />
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
          {COLONNES.map((colonne, indexColonne) => {
            const cartes = parColonne.get(colonne.statut) ?? [];
            return (
              <div key={colonne.statut} className="rounded-sm bg-encre/5 p-3">
                <div className="flex items-center justify-between px-1">
                  <h2 className="font-titre text-sm uppercase tracking-wide text-encre/80">
                    {t(colonne.cle)}
                  </h2>
                  <span className="font-mono text-xs text-encre/50">{cartes.length}</span>
                </div>

                <div className="mt-3 space-y-2">
                  {cartes.length === 0 ? (
                    <p className="px-1 py-4 text-center font-sans text-xs text-encre/50">
                      {t("colonneVide")}
                    </p>
                  ) : (
                    cartes.map((tache) => (
                      <div
                        key={tache.id}
                        className="rounded-sm border border-encre/15 bg-surface p-3 shadow-sm"
                      >
                        <Link
                          href={`/taches/${tache.id}`}
                          className="font-sans text-sm text-encre hover:underline"
                        >
                          {tache.titre}
                        </Link>
                        <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 font-sans text-xs text-encre/60">
                          {tache.echeance && (
                            <span className="font-mono">
                              {formatDate(tache.echeance, locale, { dateStyle: "long" })}
                            </span>
                          )}
                          <span
                            className={
                              tache.priorite === "haute"
                                ? "text-accentAssociation font-medium"
                                : tache.priorite === "basse"
                                  ? "text-encre/50"
                                  : ""
                            }
                          >
                            {t(
                              `priorite${
                                tache.priorite === "basse"
                                  ? "Basse"
                                  : tache.priorite === "haute"
                                    ? "Haute"
                                    : "Normale"
                              }`
                            )}
                          </span>
                        </div>
                        <div className="mt-2 flex items-center justify-between">
                          <form
                            action={
                              indexColonne > 0
                                ? changerStatutTache.bind(
                                    null,
                                    tache.id,
                                    COLONNES[indexColonne - 1].statut
                                  )
                                : undefined
                            }
                          >
                            <button
                              type="submit"
                              disabled={indexColonne === 0}
                              aria-label={t("deplacerPrecedent")}
                              className="rounded-sm p-1 text-encre/60 hover:bg-encre/10 disabled:opacity-0"
                            >
                              <ChevronLeft size={16} strokeWidth={1.75} />
                            </button>
                          </form>
                          <form
                            action={
                              indexColonne < COLONNES.length - 1
                                ? changerStatutTache.bind(
                                    null,
                                    tache.id,
                                    COLONNES[indexColonne + 1].statut
                                  )
                                : undefined
                            }
                          >
                            <button
                              type="submit"
                              disabled={indexColonne === COLONNES.length - 1}
                              aria-label={t("deplacerSuivant")}
                              className="rounded-sm p-1 text-encre/60 hover:bg-encre/10 disabled:opacity-0"
                            >
                              <ChevronRight size={16} strokeWidth={1.75} />
                            </button>
                          </form>
                        </div>
                      </div>
                    ))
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
