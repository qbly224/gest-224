import Link from "next/link";
import { ChevronLeft, ChevronRight, Target } from "lucide-react";
import { getTranslations, getLocale } from "next-intl/server";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  changerStatutObjectifPersonnel,
  creerModeleObjectifs,
} from "@/lib/actions/objectifs-personnels";
import { BarreProgression } from "@/components/dashboard/mini-charts";
import { EmptyState } from "@/components/ui/empty-state";
import { formatDate } from "@/lib/format";
import type { Locale } from "@/i18n/config";
import type { StatutObjectif } from "@prisma/client";

const COLONNES: { statut: StatutObjectif; cle: string; couleur: string }[] = [
  { statut: "en_cours", cle: "statutEnCours", couleur: "#3446A5" },
  { statut: "atteint", cle: "statutAtteint", couleur: "#187B6D" },
  { statut: "abandonne", cle: "statutAbandonne", couleur: "#64748B" },
];

export default async function ObjectifsPage() {
  const session = await requireSession();
  const t = await getTranslations("app.objectifs");
  const locale = (await getLocale()) as Locale;

  const objectifs = await prisma.objectifPersonnel.findMany({
    where: { tenantId: session.tenantId },
    orderBy: { echeance: "asc" },
  });

  const parColonne = new Map<StatutObjectif, typeof objectifs>();
  for (const colonne of COLONNES) parColonne.set(colonne.statut, []);
  for (const objectif of objectifs) {
    parColonne.get(objectif.statut)?.push(objectif);
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-titre text-2xl text-encre">{t("titre")}</h1>
        <Link
          href="/objectifs/nouveau"
          className="rounded-sm bg-encre px-4 py-2 font-sans text-sm font-medium text-ivoire hover:bg-encre-light"
        >
          {t("nouveauBouton")}
        </Link>
      </div>

      {objectifs.length === 0 ? (
        <EmptyState
          icon={Target}
          titre={t("emptyDefault")}
          description={t("emptyConseil")}
          secondaryActionForm={creerModeleObjectifs}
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
                    cartes.map((objectif) => (
                      <div
                        key={objectif.id}
                        className="rounded-sm border border-encre/15 bg-surface p-3 shadow-sm"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <Link
                            href={`/objectifs/${objectif.id}`}
                            className={`truncate font-sans text-sm hover:underline ${
                              objectif.statut === "abandonne"
                                ? "text-encre/50 line-through"
                                : "text-encre"
                            }`}
                          >
                            {objectif.titre}
                          </Link>
                          <span className="shrink-0 font-mono text-xs text-encre/60">
                            {objectif.progression}%
                          </span>
                        </div>
                        {objectif.echeance && (
                          <p className="mt-1 font-mono text-xs text-encre/60">
                            {formatDate(objectif.echeance, locale, { dateStyle: "long" })}
                          </p>
                        )}
                        <div className="mt-2">
                          <BarreProgression
                            fraction={objectif.progression / 100}
                            couleur={colonne.couleur}
                          />
                        </div>
                        <div className="mt-2 flex items-center justify-between">
                          <form
                            action={
                              indexColonne > 0
                                ? changerStatutObjectifPersonnel.bind(
                                    null,
                                    objectif.id,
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
                                ? changerStatutObjectifPersonnel.bind(
                                    null,
                                    objectif.id,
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
