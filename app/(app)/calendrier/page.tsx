import Link from "next/link";
import { ChevronLeft, ChevronRight, MapPin } from "lucide-react";
import { getTranslations, getLocale } from "next-intl/server";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatDate, formatMoisAnnee } from "@/lib/format";
import {
  parseMoisParam,
  formatMoisParam,
  moisPrecedent,
  moisSuivant,
  formatJourParam,
  parseJourParam,
  construireGrille,
} from "@/lib/calendrier/grille";
import { QuickAddForm } from "@/components/calendrier/quick-add-form";
import type { Locale } from "@/i18n/config";

const JOURS_SEMAINE = ["lun", "mar", "mer", "jeu", "ven", "sam", "dim"] as const;

export default async function CalendrierPage({
  searchParams,
}: {
  searchParams: Promise<{ mois?: string; jour?: string }>;
}) {
  const { mois: moisBrut, jour: jourBrut } = await searchParams;
  const session = await requireSession();
  const t = await getTranslations("app.calendrier");
  const locale = (await getLocale()) as Locale;

  const moisParam = parseMoisParam(moisBrut);
  const grille = construireGrille(moisParam);
  const debutGrille = grille[0];
  const finGrille = new Date(grille[41]);
  finGrille.setHours(23, 59, 59, 999);

  const aujourdhui = new Date();
  const aujourdhuiStr = formatJourParam(aujourdhui);

  const jourSelectionneDate = jourBrut ? parseJourParam(jourBrut) : null;
  const moisCourantReel =
    moisParam.annee === aujourdhui.getFullYear() && moisParam.mois === aujourdhui.getMonth() + 1;
  const jourSelectionne =
    jourSelectionneDate ?? (moisCourantReel ? aujourdhui : new Date(moisParam.annee, moisParam.mois - 1, 1));
  const jourSelectionneStr = formatJourParam(jourSelectionne);

  const [evenements, taches] = await Promise.all([
    prisma.evenementPersonnel.findMany({
      where: { tenantId: session.tenantId, debut: { gte: debutGrille, lte: finGrille } },
      orderBy: { debut: "asc" },
    }),
    prisma.tache.findMany({
      where: { tenantId: session.tenantId, echeance: { gte: debutGrille, lte: finGrille } },
      orderBy: { echeance: "asc" },
    }),
  ]);

  const evenementsParJour = new Map<string, typeof evenements>();
  for (const evenement of evenements) {
    const cle = formatJourParam(evenement.debut);
    evenementsParJour.set(cle, [...(evenementsParJour.get(cle) ?? []), evenement]);
  }
  const tachesParJour = new Map<string, typeof taches>();
  for (const tache of taches) {
    if (!tache.echeance) continue;
    const cle = formatJourParam(tache.echeance);
    tachesParJour.set(cle, [...(tachesParJour.get(cle) ?? []), tache]);
  }

  const hrefMois = (m: { annee: number; mois: number }) => `/calendrier?mois=${formatMoisParam(m)}`;
  const hrefJour = (jour: Date) =>
    `/calendrier?mois=${formatMoisParam({ annee: jour.getFullYear(), mois: jour.getMonth() + 1 })}&jour=${formatJourParam(jour)}`;

  const labelMois = formatMoisAnnee(new Date(moisParam.annee, moisParam.mois - 1, 1), locale);

  const evenementsJourSelectionne = evenementsParJour.get(jourSelectionneStr) ?? [];
  const tachesJourSelectionne = tachesParJour.get(jourSelectionneStr) ?? [];

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-titre text-2xl text-encre">{t("titre")}</h1>
        <Link
          href="/calendrier/nouveau"
          className="rounded-sm border border-encre/30 px-3 py-1.5 font-sans text-xs text-encre hover:bg-encre/5"
        >
          {t("nouveauBouton")}
        </Link>
      </div>

      <div className="mt-6 flex items-center justify-between gap-3">
        <div className="flex items-center gap-1">
          <Link
            href={hrefMois(moisPrecedent(moisParam))}
            aria-label={t("moisPrecedent")}
            className="rounded-sm p-1.5 text-encre hover:bg-encre/10"
          >
            <ChevronLeft size={18} strokeWidth={1.75} />
          </Link>
          <Link
            href={hrefMois(moisSuivant(moisParam))}
            aria-label={t("moisSuivant")}
            className="rounded-sm p-1.5 text-encre hover:bg-encre/10"
          >
            <ChevronRight size={18} strokeWidth={1.75} />
          </Link>
          <span className="ml-2 font-titre text-lg capitalize text-encre">{labelMois}</span>
        </div>
        <Link
          href={`/calendrier?mois=${formatMoisParam({ annee: aujourdhui.getFullYear(), mois: aujourdhui.getMonth() + 1 })}&jour=${aujourdhuiStr}`}
          className="rounded-sm border border-encre/30 px-3 py-1 font-sans text-xs text-encre hover:bg-encre/5"
        >
          {t("aujourdhui")}
        </Link>
      </div>

      <div className="mt-4 grid grid-cols-7 gap-px overflow-hidden rounded-sm border border-encre/15 bg-encre/15 text-xs">
        {JOURS_SEMAINE.map((j) => (
          <div key={j} className="bg-surface px-2 py-1.5 text-center font-sans font-medium text-encre/60">
            {t(`joursAbreges.${j}`)}
          </div>
        ))}
        {grille.map((jour) => {
          const cle = formatJourParam(jour);
          const horsMois = jour.getMonth() !== moisParam.mois - 1;
          const estAujourdhui = cle === aujourdhuiStr;
          const estSelectionne = cle === jourSelectionneStr;
          const evenementsDuJour = evenementsParJour.get(cle) ?? [];
          const tachesDuJour = tachesParJour.get(cle) ?? [];
          const items = [
            ...evenementsDuJour.map((e) => ({ id: e.id, titre: e.titre, type: "evenement" as const })),
            ...tachesDuJour.map((t2) => ({ id: t2.id, titre: t2.titre, type: "tache" as const })),
          ];

          return (
            <Link
              key={cle}
              href={hrefJour(jour)}
              className={`min-h-[72px] bg-surface p-1.5 sm:min-h-[92px] sm:p-2 ${
                estSelectionne ? "ring-2 ring-inset ring-accentPersonnel" : "hover:bg-encre/5"
              }`}
            >
              <span
                className={`inline-flex h-5 w-5 items-center justify-center rounded-full font-mono text-[11px] ${
                  estAujourdhui
                    ? "bg-encre text-ivoire"
                    : horsMois
                      ? "text-encre/35"
                      : "text-encre/80"
                }`}
              >
                {jour.getDate()}
              </span>
              <div className="mt-1 space-y-0.5">
                {items.slice(0, 2).map((item) => (
                  <div
                    key={`${item.type}-${item.id}`}
                    className={`truncate rounded-sm px-1 py-0.5 text-[10px] leading-tight ${
                      item.type === "evenement"
                        ? "bg-accentPersonnel-soft text-accentPersonnel"
                        : "bg-accentEntreprise-soft text-accentEntreprise"
                    }`}
                  >
                    {item.titre}
                  </div>
                ))}
                {items.length > 2 && (
                  <div className="px-1 font-sans text-[10px] text-encre/50">
                    {t("plusAutres", { nombre: items.length - 2 })}
                  </div>
                )}
              </div>
            </Link>
          );
        })}
      </div>

      <div className="mt-6">
        <h2 className="font-titre text-lg capitalize text-encre">
          {formatDate(jourSelectionne, locale, { weekday: "long", day: "numeric", month: "long" })}
        </h2>

        {evenementsJourSelectionne.length === 0 && tachesJourSelectionne.length === 0 ? (
          <p className="mt-2 font-sans text-sm text-encre/70">{t("emptyJour")}</p>
        ) : (
          <ul className="mt-2 divide-y divide-encre/10">
            {evenementsJourSelectionne.map((evenement) => (
              <li key={evenement.id} className="flex items-center gap-2 py-2">
                <span className="h-2 w-2 shrink-0 rounded-full bg-accentPersonnel" aria-hidden="true" />
                <Link href={`/calendrier/${evenement.id}`} className="font-sans text-sm text-encre hover:underline">
                  {evenement.titre}
                </Link>
                <span className="font-mono text-xs text-encre/60">
                  {formatDate(evenement.debut, locale, { timeStyle: "short" })}
                </span>
                {evenement.lieu && (
                  <span className="inline-flex items-center gap-1 font-sans text-xs text-encre/60">
                    <MapPin size={12} strokeWidth={1.75} />
                    {evenement.lieu}
                  </span>
                )}
              </li>
            ))}
            {tachesJourSelectionne.map((tache) => (
              <li key={tache.id} className="flex items-center gap-2 py-2">
                <span className="h-2 w-2 shrink-0 rounded-full bg-accentEntreprise" aria-hidden="true" />
                <Link
                  href={`/taches/${tache.id}`}
                  className={`font-sans text-sm hover:underline ${
                    tache.statut === "terminee" ? "text-encre/50 line-through" : "text-encre"
                  }`}
                >
                  {tache.titre}
                </Link>
              </li>
            ))}
          </ul>
        )}

        <QuickAddForm jour={jourSelectionneStr} />
      </div>
    </div>
  );
}
