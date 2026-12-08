import Link from "next/link";
import { HardHat } from "lucide-react";
import { getTranslations, getLocale } from "next-intl/server";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { changerStatutChantier, supprimerChantier } from "@/lib/actions/chantiers";
import { BoutonSupprimer } from "@/components/forms/bouton-supprimer";
import { EmptyState } from "@/components/ui/empty-state";
import { formatEuros, formatDate } from "@/lib/format";
import type { Locale } from "@/i18n/config";
import type { Prisma, StatutChantier } from "@prisma/client";

const COLONNES: { statut: StatutChantier; cle: string }[] = [
  { statut: "a_faire", cle: "aFaire" },
  { statut: "en_cours", cle: "enCours" },
  { statut: "fait", cle: "fait" },
  { statut: "annule", cle: "annule" },
];

export default async function ChantiersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const session = await requireSession();
  const t = await getTranslations("app.chantiers");
  const locale = (await getLocale()) as Locale;
  const terme = q?.trim();

  const where: Prisma.ChantierWhereInput = {
    tenantId: session.tenantId,
    ...(terme
      ? {
          OR: [
            { titre: { contains: terme, mode: "insensitive" } },
            { client: { raisonSociale: { contains: terme, mode: "insensitive" } } },
            { client: { nom: { contains: terme, mode: "insensitive" } } },
            { client: { prenom: { contains: terme, mode: "insensitive" } } },
          ],
        }
      : {}),
  };

  const chantiers = await prisma.chantier.findMany({
    where,
    include: { client: true },
    orderBy: [{ dateEcheance: "asc" }, { createdAt: "desc" }],
  });

  const parColonne = new Map<StatutChantier, typeof chantiers>();
  for (const colonne of COLONNES) parColonne.set(colonne.statut, []);
  for (const chantier of chantiers) {
    parColonne.get(chantier.statut)?.push(chantier);
  }

  const maintenant = new Date();

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-titre text-2xl text-encre">{t("titre")}</h1>
        <Link
          href="/chantiers/nouveau"
          className="rounded-sm bg-encre px-4 py-2 font-sans text-sm font-medium text-ivoire hover:bg-encre-light"
        >
          {t("nouveauBouton")}
        </Link>
      </div>

      <form className="mt-4 flex flex-wrap items-center gap-2" method="get">
        <input
          type="search"
          name="q"
          defaultValue={q ?? ""}
          placeholder={t("rechercherPlaceholder")}
          className="w-full max-w-xs rounded-sm border border-encre/30 bg-ivoire px-3 py-2 font-sans text-sm text-encre placeholder:text-encre/70 focus:border-encre focus:outline-none"
        />
        <button
          type="submit"
          className="rounded-sm border border-encre/30 px-4 py-2 font-sans text-sm text-encre hover:bg-encre/5"
        >
          {t("filtrer")}
        </button>
        {q && (
          <a href="?" className="font-sans text-xs text-encre/75 underline">
            {t("reinitialiser")}
          </a>
        )}
      </form>

      {chantiers.length === 0 ? (
        <EmptyState
          icon={HardHat}
          titre={q ? t("emptyFiltre") : t("emptyDefault")}
          description={q ? undefined : t("emptyConseil")}
          accentClassName="bg-accentEntreprise-soft text-accentEntreprise"
        />
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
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
                    cartes.map((chantier) => {
                      const enRetard =
                        chantier.dateEcheance &&
                        chantier.statut !== "fait" &&
                        chantier.statut !== "annule" &&
                        chantier.dateEcheance < maintenant;
                      return (
                        <div
                          key={chantier.id}
                          className="rounded-sm border border-encre/15 bg-surface p-3 shadow-sm"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <Link
                              href={`/chantiers/${chantier.id}`}
                              className="font-sans text-sm text-encre hover:underline"
                            >
                              {chantier.titre}
                            </Link>
                            <form action={supprimerChantier.bind(null, chantier.id)}>
                              <BoutonSupprimer
                                confirmMessage={t("confirmSuppression", { titre: chantier.titre })}
                              />
                            </form>
                          </div>
                          {chantier.client && (
                            <p className="mt-0.5 font-sans text-xs text-encre/60">
                              {chantier.client.type === "professionnel"
                                ? chantier.client.raisonSociale
                                : `${chantier.client.prenom ?? ""} ${chantier.client.nom ?? ""}`.trim()}
                            </p>
                          )}
                          <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs text-encre/60">
                            {chantier.montant !== null && (
                              <span>{formatEuros(Number(chantier.montant), locale)}</span>
                            )}
                            {chantier.dateEcheance && (
                              <span>{formatDate(chantier.dateEcheance, locale, { dateStyle: "long" })}</span>
                            )}
                          </div>
                          {enRetard && (
                            <span className="mt-1.5 inline-block rounded-full bg-red-50 px-2 py-0.5 font-sans text-[11px] text-red-700">
                              {t("enRetard")}
                            </span>
                          )}
                          <div className="mt-2 flex items-center justify-between">
                            <form action={changerStatutChantier.bind(null, chantier.id)}>
                              <input
                                type="hidden"
                                name="statut"
                                value={indexColonne > 0 ? COLONNES[indexColonne - 1].statut : colonne.statut}
                              />
                              <button
                                type="submit"
                                disabled={indexColonne === 0}
                                className="rounded-sm px-1.5 py-1 font-sans text-xs text-encre/60 hover:bg-encre/10 disabled:opacity-0"
                              >
                                ← {indexColonne > 0 && t(COLONNES[indexColonne - 1].cle)}
                              </button>
                            </form>
                            <form action={changerStatutChantier.bind(null, chantier.id)}>
                              <input
                                type="hidden"
                                name="statut"
                                value={
                                  indexColonne < COLONNES.length - 1
                                    ? COLONNES[indexColonne + 1].statut
                                    : colonne.statut
                                }
                              />
                              <button
                                type="submit"
                                disabled={indexColonne === COLONNES.length - 1}
                                className="rounded-sm px-1.5 py-1 font-sans text-xs text-encre/60 hover:bg-encre/10 disabled:opacity-0"
                              >
                                {indexColonne < COLONNES.length - 1 && t(COLONNES[indexColonne + 1].cle)} →
                              </button>
                            </form>
                          </div>
                        </div>
                      );
                    })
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
