import Link from "next/link";
import { getTranslations, getLocale } from "next-intl/server";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Dumbbell, Flame } from "lucide-react";
import { formatDate } from "@/lib/format";
import { MiniBarres } from "@/components/dashboard/mini-charts";
import { EmptyState } from "@/components/ui/empty-state";
import { SuggestionBanner } from "@/components/app/suggestion-banner";
import {
  calculerFenetreSportive,
  calculerStreakSemaines,
  moyenneSemainesPrecedentes,
} from "@/lib/coaching/suggestions-sport";
import type { Locale } from "@/i18n/config";

const NB_SEMAINES = 8;
const COULEUR_SPORT = "#187B6D";

export default async function SportPage() {
  const session = await requireSession();
  const t = await getTranslations("app.sport");
  const locale = (await getLocale()) as Locale;
  const maintenant = new Date();

  const debutFenetre = new Date();
  debutFenetre.setHours(0, 0, 0, 0);
  debutFenetre.setDate(debutFenetre.getDate() - debutFenetre.getDay() - 7 * (NB_SEMAINES - 1) + 1);

  const [tenant, seances, nbSeances, dureeTotale, seancesRecentes] = await Promise.all([
    prisma.tenant.findUniqueOrThrow({
      where: { id: session.tenantId },
      select: { suggestionsMasquees: true },
    }),
    prisma.seanceSportive.findMany({
      where: { tenantId: session.tenantId },
      orderBy: { date: "desc" },
    }),
    prisma.seanceSportive.count({ where: { tenantId: session.tenantId } }),
    prisma.seanceSportive.aggregate({
      where: { tenantId: session.tenantId },
      _sum: { dureeMinutes: true },
    }),
    prisma.seanceSportive.findMany({
      where: { tenantId: session.tenantId, date: { gte: debutFenetre } },
      select: { date: true, dureeMinutes: true },
    }),
  ]);

  const { minutesParSemaine, seancesParSemaine } = calculerFenetreSportive(
    seancesRecentes,
    NB_SEMAINES,
    debutFenetre
  );
  const seancesCetteSemaine = seancesParSemaine[NB_SEMAINES - 1];
  const moyenneSeances = moyenneSemainesPrecedentes(seancesParSemaine);
  const streak = calculerStreakSemaines(seancesParSemaine);

  const aVenir = seances.filter((s) => s.date >= maintenant).sort((a, b) => a.date.getTime() - b.date.getTime());
  const historique = seances.filter((s) => s.date < maintenant);

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-titre text-2xl text-encre">{t("titre")}</h1>
        <div className="flex items-center gap-2">
          <Link
            href="/sport/programme"
            className="rounded-sm border border-encre/30 px-4 py-2 font-sans text-sm text-encre hover:bg-encre/5"
          >
            {t("programmeBouton")}
          </Link>
          <Link
            href="/sport/nouveau"
            className="rounded-sm bg-encre px-4 py-2 font-sans text-sm font-medium text-ivoire hover:bg-encre-light"
          >
            {t("nouveauBouton")}
          </Link>
        </div>
      </div>

      {nbSeances > 0 && (
        <SuggestionBanner
          cle="sport"
          masquees={tenant.suggestionsMasquees}
          className="mt-6 rounded-sm border border-encre/15 bg-accentPersonnel-soft p-4"
        >
          <p className="font-sans text-sm text-encre">
            {seancesCetteSemaine > 0
              ? t("suggestionTendance", {
                  count: seancesCetteSemaine,
                  moyenne: moyenneSeances.toFixed(1),
                })
              : t("suggestionAucuneSeance")}
          </p>
          {streak > 0 && (
            <p className="mt-1 flex items-center gap-1.5 font-sans text-sm text-encre/80">
              <Flame size={15} strokeWidth={1.75} />
              {t("suggestionStreak", { count: streak })}
            </p>
          )}
        </SuggestionBanner>
      )}

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-sm border border-encre/15 bg-surface shadow-sm p-5">
          <p className="font-sans text-sm text-encre/75">{t("nbSeances")}</p>
          <p className="mt-1 font-mono text-2xl text-encre">{nbSeances}</p>
        </div>
        <div className="rounded-sm border border-encre/15 bg-surface shadow-sm p-5">
          <p className="font-sans text-sm text-encre/75">{t("dureeTotale")}</p>
          <p className="mt-1 font-mono text-2xl text-encre">
            {dureeTotale._sum.dureeMinutes ?? 0} {t("minutesCourt")}
          </p>
        </div>
        <div className="flex items-center justify-between rounded-sm border border-encre/15 bg-surface shadow-sm p-5">
          <p className="font-sans text-sm text-encre/75">{t("activiteRecente")}</p>
          <MiniBarres valeurs={minutesParSemaine} couleur={COULEUR_SPORT} />
        </div>
      </div>

      {seances.length === 0 ? (
        <EmptyState icon={Dumbbell} titre={t("emptyDefault")} description={t("emptyConseil")} />
      ) : (
        <>
          {aVenir.length > 0 && (
            <>
              <h2 className="mt-8 font-titre text-lg text-encre">{t("aVenir")}</h2>
              <ul className="mt-3 divide-y divide-encre/10">
                {aVenir.map((seance) => (
                  <li key={seance.id} className="py-3">
                    <Link href={`/sport/${seance.id}`} className="font-sans text-sm text-encre hover:underline">
                      {seance.activite}
                    </Link>
                    <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs text-encre/60">
                      <span>{formatDate(seance.date, locale, { dateStyle: "long" })}</span>
                      {seance.dureeMinutes !== null && <span>{seance.dureeMinutes} {t("minutesCourt")}</span>}
                    </div>
                  </li>
                ))}
              </ul>
            </>
          )}

          <h2 className="mt-8 font-titre text-lg text-encre">{t("historique")}</h2>
          {historique.length === 0 ? (
            <p className="mt-3 font-sans text-sm text-encre/60">{t("emptyHistorique")}</p>
          ) : (
            <ul className="mt-3 divide-y divide-encre/10">
              {historique.map((seance) => (
                <li key={seance.id} className="py-3">
                  <Link href={`/sport/${seance.id}`} className="font-sans text-sm text-encre hover:underline">
                    {seance.activite}
                  </Link>
                  <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs text-encre/60">
                    <span>{formatDate(seance.date, locale, { dateStyle: "long" })}</span>
                    {seance.dureeMinutes !== null && <span>{seance.dureeMinutes} {t("minutesCourt")}</span>}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </div>
  );
}
