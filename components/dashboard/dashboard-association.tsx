import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { prisma } from "@/lib/prisma";
import { formatEuros, formatDate } from "@/lib/format";
import { obtenirLocale } from "@/i18n/request";
import { limitesEffectives } from "@/lib/plans";
import { OnboardingChecklist } from "@/components/app/onboarding-checklist";
import { SuggestionBanner } from "@/components/app/suggestion-banner";
import { calculerSuggestionsAssociation } from "@/lib/suggestions-association";
import { calculerSuggestionsDons } from "@/lib/suggestions-dons";
import { calculerSuggestionsTresorerieAssociation } from "@/lib/suggestions-tresorerie";
import { envoyerRelanceMembre } from "@/lib/actions/relances-suggestions";
import type { SessionPayload } from "@/lib/session";

export async function DashboardAssociation({ session }: { session: SessionPayload }) {
  const locale = await obtenirLocale();
  const t = await getTranslations("app.dashboard");
  const tOnboarding = await getTranslations("app.onboarding");

  const [
    tenant,
    nbMembresActifs,
    nbMembresTotal,
    cotisationsImpayees,
    prochainesReunions,
    nbCotisationsTotal,
    nbReunionsTotal,
    nbAnnonces,
    suggestions,
    suggestionsDons,
    suggestionsTresorerie,
  ] = await Promise.all([
    prisma.tenant.findUniqueOrThrow({ where: { id: session.tenantId } }),
    prisma.membre.count({ where: { tenantId: session.tenantId, actif: true } }),
    prisma.membre.count({ where: { tenantId: session.tenantId } }),
    prisma.cotisation.findMany({
      where: { tenantId: session.tenantId, datePaiement: null },
      select: { montant: true },
    }),
    prisma.reunion.findMany({
      where: { tenantId: session.tenantId, date: { gte: new Date() } },
      orderBy: { date: "asc" },
      take: 5,
    }),
    prisma.cotisation.count({ where: { tenantId: session.tenantId } }),
    prisma.reunion.count({ where: { tenantId: session.tenantId } }),
    prisma.annonce.count({ where: { tenantId: session.tenantId } }),
    calculerSuggestionsAssociation(session.tenantId),
    calculerSuggestionsDons(session.tenantId),
    calculerSuggestionsTresorerieAssociation(session.tenantId),
  ]);

  const plan = limitesEffectives(tenant);
  const montantImpaye = cotisationsImpayees.reduce((total, c) => total + Number(c.montant), 0);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-titre text-2xl text-encre">{t("titre")}</h1>
        <p className="mt-1 font-sans text-sm text-encre/70">{tenant.raisonSociale}</p>
      </div>

      {!tenant.onboardingMasque && (
        <OnboardingChecklist
          etapes={[
            { label: tOnboarding("etapeMembre"), fait: nbMembresTotal > 0, href: "/membres/nouveau" },
            {
              label: tOnboarding("etapeCotisation"),
              fait: nbCotisationsTotal > 0,
              href: "/cotisations/nouveau",
            },
            {
              label: tOnboarding("etapeReunion"),
              fait: nbReunionsTotal > 0,
              href: "/reunions/nouveau",
            },
            {
              label: tOnboarding("etapeAnnonce"),
              fait: nbAnnonces > 0,
              href: "/annonces/nouveau",
            },
          ]}
        />
      )}

      {(suggestions.nbMembresNonRenouveles > 0 || suggestions.ecartCotisationsPourcentage !== null) && (
        <SuggestionBanner
          cle="association-cotisations"
          masquees={tenant.suggestionsMasquees}
          className="rounded-sm bg-accentAssociation-soft px-3 py-2 font-sans text-sm text-accentAssociation"
        >
          {suggestions.nbMembresNonRenouveles > 0 && (
            <>
              {suggestions.nbMembresNonRenouveles}{" "}
              {suggestions.nbMembresNonRenouveles > 1
                ? t("membresNonRenouvelesPluriel")
                : t("membresNonRenouveles")}{" "}
              <Link href="/membres" className="underline">
                {t("voir")}
              </Link>
              {suggestions.ecartCotisationsPourcentage !== null && " · "}
            </>
          )}
          {suggestions.ecartCotisationsPourcentage !== null && (
            <>
              {suggestions.ecartCotisationsPourcentage >= 0
                ? t("ecartCotisationsHausse", { pourcentage: suggestions.ecartCotisationsPourcentage })
                : t("ecartCotisationsBaisse", { pourcentage: Math.abs(suggestions.ecartCotisationsPourcentage) })}
            </>
          )}
          {suggestions.membresActionnables.length > 0 && (
            <ul className="mt-2 space-y-1.5">
              {suggestions.membresActionnables.map((m) => (
                <li key={m.id} className="flex items-center justify-between gap-3">
                  <span className="truncate">{m.nom}</span>
                  {m.email ? (
                    <form action={envoyerRelanceMembre.bind(null, m.id)}>
                      <button type="submit" className="shrink-0 font-sans text-xs underline hover:no-underline">
                        {t("envoyerRelance")}
                      </button>
                    </form>
                  ) : (
                    <span className="shrink-0 font-sans text-xs opacity-70">{t("emailManquant")}</span>
                  )}
                </li>
              ))}
            </ul>
          )}
        </SuggestionBanner>
      )}

      {(suggestionsDons.nbDonateursARelancer > 0 || suggestionsDons.ecartDonsPourcentage !== null) && (
        <SuggestionBanner
          cle="association-dons"
          masquees={tenant.suggestionsMasquees}
          className="rounded-sm bg-accentAssociation-soft px-3 py-2 font-sans text-sm text-accentAssociation"
        >
          {suggestionsDons.nbDonateursARelancer > 0 && (
            <>
              {suggestionsDons.nbDonateursARelancer}{" "}
              {suggestionsDons.nbDonateursARelancer > 1
                ? t("donateursARelancerPluriel")
                : t("donateursARelancer")}{" "}
              <Link href="/dons" className="underline">
                {t("voir")}
              </Link>
              {suggestionsDons.ecartDonsPourcentage !== null && " · "}
            </>
          )}
          {suggestionsDons.ecartDonsPourcentage !== null && (
            <>
              {suggestionsDons.ecartDonsPourcentage >= 0
                ? t("ecartDonsHausse", { pourcentage: suggestionsDons.ecartDonsPourcentage })
                : t("ecartDonsBaisse", { pourcentage: Math.abs(suggestionsDons.ecartDonsPourcentage) })}
            </>
          )}
        </SuggestionBanner>
      )}

      {suggestionsTresorerie.ecartsBudget.length > 0 && (
        <SuggestionBanner
          cle="association-tresorerie"
          masquees={tenant.suggestionsMasquees}
          className="rounded-sm bg-accentAssociation-soft px-3 py-2 font-sans text-sm text-accentAssociation"
        >
          <ul className="space-y-1">
            {suggestionsTresorerie.ecartsBudget.map((e) => (
              <li key={`${e.type}-${e.categorie}`}>
                {e.type === "depense"
                  ? t("ecartBudgetDepassement", { categorie: e.categorie, pourcentage: Math.round(e.fraction * 100) })
                  : t("ecartBudgetRetardRecette", {
                      categorie: e.categorie,
                      pourcentage: Math.round(e.fraction * 100),
                    })}
              </li>
            ))}
          </ul>
          <Link href="/budget" className="mt-1 inline-block underline">
            {t("voir")}
          </Link>
        </SuggestionBanner>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-sm border border-encre/15 bg-surface shadow-sm p-5">
          <p className="font-sans text-sm text-encre/75">{t("membresActifs")}</p>
          <p className="mt-1 font-mono text-2xl text-encre">
            {nbMembresActifs}
            {plan.limiteMembres !== null && (
              <span className="text-encre/70"> / {plan.limiteMembres}</span>
            )}
          </p>
          <p className="mt-0.5 font-sans text-xs text-encre/70">
            {t("surTotal", { total: nbMembresTotal })}
          </p>
        </div>

        <div className="rounded-sm border border-encre/15 bg-surface shadow-sm p-5">
          <p className="font-sans text-sm text-encre/75">{t("cotisationsImpayees")}</p>
          <p className="mt-1 font-mono text-2xl text-encre">{cotisationsImpayees.length}</p>
          {cotisationsImpayees.length > 0 && (
            <p className="mt-0.5 font-sans text-xs text-encre/70">
              {formatEuros(montantImpaye, locale)}
            </p>
          )}
        </div>

        <div className="rounded-sm border border-encre/15 bg-surface shadow-sm p-5">
          <p className="font-sans text-sm text-encre/75">{t("prochainesReunions")}</p>
          <p className="mt-1 font-mono text-2xl text-encre">{prochainesReunions.length}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        <div>
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-titre text-lg text-encre">{t("prochainesReunions")}</h2>
            <Link href="/reunions" className="font-sans text-sm text-encre underline">
              {t("voirTout")}
            </Link>
          </div>
          {prochainesReunions.length === 0 ? (
            <p className="mt-3 font-sans text-sm text-encre/75">{t("aucuneReunion")}</p>
          ) : (
            <ul className="mt-3 divide-y divide-encre/10">
              {prochainesReunions.map((reunion) => (
                <li key={reunion.id} className="py-2">
                  <Link
                    href={`/reunions/${reunion.id}`}
                    className="font-sans text-sm text-encre hover:underline"
                  >
                    {reunion.titre}
                  </Link>
                  <p className="font-mono text-xs text-encre/70">
                    {formatDate(reunion.date, locale, { dateStyle: "long", timeStyle: "short" })}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div>
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-titre text-lg text-encre">{t("cotisationsImpayees")}</h2>
            <Link href="/cotisations?statut=impayees" className="font-sans text-sm text-encre underline">
              {t("voirTout")}
            </Link>
          </div>
          {cotisationsImpayees.length === 0 ? (
            <p className="mt-3 font-sans text-sm text-encre/75">{t("aucuneCotisationImpayee")}</p>
          ) : (
            <p className="mt-3 font-sans text-sm text-encre/80">
              {t("montantTotalImpaye", { montant: formatEuros(montantImpaye, locale) })}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
