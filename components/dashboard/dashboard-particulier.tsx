import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { prisma } from "@/lib/prisma";
import { formatDate, formatEuros } from "@/lib/format";
import { obtenirLocale } from "@/i18n/request";
import { calculerAgregatsFinancesPersonnelles } from "@/lib/comptabilite/agregats-personnels";
import { calculerSuggestionsObjectifs } from "@/lib/suggestions-objectifs";
import { calculerSuggestionsVehicules } from "@/lib/suggestions-vehicules";
import { calculerSuggestionsTaches } from "@/lib/suggestions-taches";
import { calculerSuggestionsAchats } from "@/lib/suggestions-achats";
import { calculerSuggestionsContacts } from "@/lib/suggestions-contacts";
import { calculerSuggestionsJardinage } from "@/lib/suggestions-jardinage";
import { replanifierTacheADemain } from "@/lib/actions/taches";
import { arroserPlanteAujourdhui } from "@/lib/actions/plantes";
import { MiniBarres, MiniDonut, BarreProgression } from "@/components/dashboard/mini-charts";
import { ModuleLauncherPersonnel } from "@/components/dashboard/module-launcher-personnel";
import { OnboardingChecklist } from "@/components/app/onboarding-checklist";
import { SuggestionBanner } from "@/components/app/suggestion-banner";
import type { SessionPayload } from "@/lib/session";

const COULEUR_TACHES = "#187B6D";
const COULEUR_DEPENSES = "#3446A5";
const COULEURS_OBJECTIFS = ["#3446A5", "#187B6D", "#A65B18", "#8B5CF6"];

export async function DashboardParticulier({ session }: { session: SessionPayload }) {
  const locale = await obtenirLocale();
  const t = await getTranslations("app.dashboard");
  const tOnboarding = await getTranslations("app.onboarding");

  const [
    tenant,
    tachesAFaire,
    tachesTotal,
    prochainesTaches,
    prochainsEvenements,
    agregatsFinances,
    objectifsEnCours,
    nbDepenses,
    nbObjectifsTotal,
    nbRacineArbre,
    suggestionsObjectifs,
    suggestionsVehicules,
    suggestionsTaches,
    suggestionsAchats,
    suggestionsContacts,
    suggestionsJardinage,
  ] = await Promise.all([
    prisma.tenant.findUniqueOrThrow({ where: { id: session.tenantId } }),
    prisma.tache.count({
      where: { tenantId: session.tenantId, statut: { not: "terminee" } },
    }),
    prisma.tache.count({ where: { tenantId: session.tenantId } }),
    prisma.tache.findMany({
      where: {
        tenantId: session.tenantId,
        statut: { not: "terminee" },
        echeance: { not: null },
      },
      orderBy: { echeance: "asc" },
      take: 5,
    }),
    prisma.evenementPersonnel.findMany({
      where: { tenantId: session.tenantId, debut: { gte: new Date() } },
      orderBy: { debut: "asc" },
      take: 5,
    }),
    calculerAgregatsFinancesPersonnelles(session.tenantId, 6, locale),
    prisma.objectifPersonnel.findMany({
      where: { tenantId: session.tenantId, statut: "en_cours" },
      orderBy: { createdAt: "desc" },
      take: 4,
    }),
    prisma.depense.count({ where: { tenantId: session.tenantId } }),
    prisma.objectifPersonnel.count({ where: { tenantId: session.tenantId } }),
    prisma.personneArbre.count({ where: { tenantId: session.tenantId, estMoi: true } }),
    calculerSuggestionsObjectifs(session.tenantId),
    calculerSuggestionsVehicules(session.tenantId),
    calculerSuggestionsTaches(session.tenantId),
    calculerSuggestionsAchats(session.tenantId),
    calculerSuggestionsContacts(session.tenantId),
    calculerSuggestionsJardinage(session.tenantId),
  ]);

  const tachesTerminees = tachesTotal - tachesAFaire;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-titre text-2xl text-encre">{t("titre")}</h1>
        <p className="mt-1 font-sans text-sm text-encre/70">{tenant.raisonSociale}</p>
      </div>

      {!tenant.onboardingMasque && (
        <OnboardingChecklist
          etapes={[
            { label: tOnboarding("etapeTache"), fait: tachesTotal > 0, href: "/taches/nouveau" },
            { label: tOnboarding("etapeDepense"), fait: nbDepenses > 0, href: "/depenses" },
            {
              label: tOnboarding("etapeArbre"),
              fait: nbRacineArbre > 0,
              href: "/arbre-genealogique",
            },
            {
              label: tOnboarding("etapeObjectif"),
              fait: nbObjectifsTotal > 0,
              href: "/objectifs/nouveau",
            },
          ]}
        />
      )}

      {(suggestionsObjectifs.nbObjectifsEcheanceDepassee > 0 ||
        suggestionsObjectifs.nbObjectifsRythmeFaible > 0 ||
        suggestionsVehicules.nbVehiculesActionRequise > 0 ||
        suggestionsVehicules.nbVehiculesFicheAMettreAJour > 0) && (
        <SuggestionBanner
          cle="particulier-objectifs-vehicules"
          masquees={tenant.suggestionsMasquees}
          className="rounded-sm bg-accentAssociation-soft px-3 py-2 font-sans text-sm text-accentAssociation"
        >
          {suggestionsObjectifs.nbObjectifsEcheanceDepassee > 0 && (
            <>
              {suggestionsObjectifs.nbObjectifsEcheanceDepassee}{" "}
              {suggestionsObjectifs.nbObjectifsEcheanceDepassee > 1
                ? t("objectifsEcheanceDepasseePluriel")
                : t("objectifsEcheanceDepassee")}{" "}
              <Link href="/objectifs" className="underline">
                {t("voir")}
              </Link>
              {(suggestionsObjectifs.nbObjectifsRythmeFaible > 0 ||
                suggestionsVehicules.nbVehiculesActionRequise > 0 ||
                suggestionsVehicules.nbVehiculesFicheAMettreAJour > 0) &&
                " · "}
            </>
          )}
          {suggestionsObjectifs.nbObjectifsRythmeFaible > 0 && (
            <>
              {suggestionsObjectifs.nbObjectifsRythmeFaible}{" "}
              {suggestionsObjectifs.nbObjectifsRythmeFaible > 1
                ? t("objectifsRythmeFaiblePluriel")
                : t("objectifsRythmeFaible")}{" "}
              <Link href="/objectifs" className="underline">
                {t("voir")}
              </Link>
              {(suggestionsVehicules.nbVehiculesActionRequise > 0 ||
                suggestionsVehicules.nbVehiculesFicheAMettreAJour > 0) &&
                " · "}
            </>
          )}
          {suggestionsVehicules.nbVehiculesActionRequise > 0 && (
            <>
              {suggestionsVehicules.nbVehiculesActionRequise}{" "}
              {suggestionsVehicules.nbVehiculesActionRequise > 1
                ? t("vehiculesActionRequisePluriel")
                : t("vehiculesActionRequise")}{" "}
              <Link href="/vehicules" className="underline">
                {t("voir")}
              </Link>
              {suggestionsVehicules.nbVehiculesFicheAMettreAJour > 0 && " · "}
            </>
          )}
          {suggestionsVehicules.nbVehiculesFicheAMettreAJour > 0 && (
            <>
              {suggestionsVehicules.nbVehiculesFicheAMettreAJour}{" "}
              {suggestionsVehicules.nbVehiculesFicheAMettreAJour > 1
                ? t("vehiculesFicheAMettreAJourPluriel")
                : t("vehiculesFicheAMettreAJour")}{" "}
              <Link href="/vehicules" className="underline">
                {t("voir")}
              </Link>
            </>
          )}
        </SuggestionBanner>
      )}

      {suggestionsTaches.nbTachesARepLanifier > 0 && (
        <SuggestionBanner
          cle="particulier-taches"
          masquees={tenant.suggestionsMasquees}
          className="rounded-sm bg-accentAssociation-soft px-3 py-2 font-sans text-sm text-accentAssociation"
        >
          {suggestionsTaches.nbTachesARepLanifier}{" "}
          {suggestionsTaches.nbTachesARepLanifier > 1 ? t("tachesARepLanifierPluriel") : t("tachesARepLanifier")}{" "}
          <Link href="/taches" className="underline">
            {t("voir")}
          </Link>
          <ul className="mt-2 space-y-1.5">
            {suggestionsTaches.tachesActionnables.map((tache) => (
              <li key={tache.id} className="flex items-center justify-between gap-3">
                <span className="truncate">{tache.titre}</span>
                <form action={replanifierTacheADemain.bind(null, tache.id)}>
                  <button type="submit" className="shrink-0 font-sans text-xs underline hover:no-underline">
                    {t("replanifierDemain")}
                  </button>
                </form>
              </li>
            ))}
          </ul>
        </SuggestionBanner>
      )}

      {(suggestionsAchats.nbGarantiesBientotExpirees > 0 ||
        suggestionsContacts.nbAnniversairesProches > 0) && (
        <SuggestionBanner
          cle="particulier-achats-contacts"
          masquees={tenant.suggestionsMasquees}
          className="rounded-sm bg-accentAssociation-soft px-3 py-2 font-sans text-sm text-accentAssociation"
        >
          {suggestionsAchats.nbGarantiesBientotExpirees > 0 && (
            <>
              {suggestionsAchats.nbGarantiesBientotExpirees}{" "}
              {suggestionsAchats.nbGarantiesBientotExpirees > 1
                ? t("garantiesBientotExpireesPluriel")
                : t("garantiesBientotExpirees")}{" "}
              <Link href="/achats" className="underline">
                {t("voir")}
              </Link>
              {suggestionsContacts.nbAnniversairesProches > 0 && " · "}
            </>
          )}
          {suggestionsContacts.nbAnniversairesProches > 0 && (
            <>
              {suggestionsContacts.nbAnniversairesProches}{" "}
              {suggestionsContacts.nbAnniversairesProches > 1
                ? t("anniversairesProchesPluriel")
                : t("anniversairesProches")}{" "}
              <Link href="/contacts" className="underline">
                {t("voir")}
              </Link>
            </>
          )}
        </SuggestionBanner>
      )}

      {suggestionsJardinage.nbPlantesAArroser > 0 && (
        <SuggestionBanner
          cle="particulier-jardinage"
          masquees={tenant.suggestionsMasquees}
          className="rounded-sm bg-accentAssociation-soft px-3 py-2 font-sans text-sm text-accentAssociation"
        >
          {suggestionsJardinage.nbPlantesAArroser}{" "}
          {suggestionsJardinage.nbPlantesAArroser > 1 ? t("plantesAArroserPluriel") : t("plantesAArroser")}{" "}
          <Link href="/jardinage" className="underline">
            {t("voir")}
          </Link>
          <ul className="mt-2 space-y-1.5">
            {suggestionsJardinage.plantesActionnables.map((plante) => (
              <li key={plante.id} className="flex items-center justify-between gap-3">
                <span className="truncate">{plante.nom}</span>
                <form action={arroserPlanteAujourdhui.bind(null, plante.id)}>
                  <button type="submit" className="shrink-0 font-sans text-xs underline hover:no-underline">
                    {t("marquerArrose")}
                  </button>
                </form>
              </li>
            ))}
          </ul>
        </SuggestionBanner>
      )}

      <ModuleLauncherPersonnel profil={tenant.profil} />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="flex items-center justify-between rounded-sm border border-encre/15 bg-surface shadow-sm p-5">
          <div>
            <p className="font-sans text-sm text-encre/75">{t("tachesEnCours")}</p>
            <p className="mt-1 font-mono text-2xl text-encre">{tachesAFaire}</p>
            {tachesTotal > 0 && (
              <p className="mt-1 font-sans text-xs text-encre/60">
                {t("tachesTerminees", { termine: tachesTerminees, total: tachesTotal })}
              </p>
            )}
          </div>
          {tachesTotal > 0 && (
            <MiniDonut valeur={tachesTerminees} total={tachesTotal} couleur={COULEUR_TACHES} />
          )}
        </div>

        <Link
          href="/depenses"
          className="flex items-center justify-between rounded-sm border border-encre/15 bg-surface shadow-sm p-5 hover:border-encre/30"
        >
          <div>
            <p className="font-sans text-sm text-encre/75">{t("ceMois")}</p>
            <p className="mt-1 font-mono text-2xl text-encre">
              {formatEuros(agregatsFinances.totalMoisCourant, locale)}
            </p>
            <p className="mt-1 font-sans text-xs text-encre/60 underline">{t("voirDepenses")}</p>
          </div>
          <MiniBarres
            valeurs={agregatsFinances.mois.map((m) => m.montant)}
            couleur={COULEUR_DEPENSES}
          />
        </Link>

        <div className="rounded-sm border border-encre/15 bg-surface shadow-sm p-5">
          <div className="flex items-center justify-between gap-3">
            <p className="font-sans text-sm text-encre/75">{t("objectifsEnCours")}</p>
            <Link href="/objectifs" className="font-sans text-xs text-encre underline">
              {t("voirTout")}
            </Link>
          </div>
          <p className="mt-1 font-mono text-2xl text-encre">{objectifsEnCours.length}</p>
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-titre text-lg text-encre">{t("objectifsEnCours")}</h2>
          <Link href="/objectifs" className="font-sans text-sm text-encre underline">
            {t("voirTout")}
          </Link>
        </div>
        {objectifsEnCours.length === 0 ? (
          <p className="mt-3 font-sans text-sm text-encre/75">
            {t("aucunObjectif")}{" "}
            <Link href="/objectifs/nouveau" className="underline">
              {t("creerObjectif")}
            </Link>
          </p>
        ) : (
          <ul className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {objectifsEnCours.map((objectif, i) => (
              <li key={objectif.id} className="rounded-sm border border-encre/15 bg-surface shadow-sm p-4">
                <div className="flex items-center justify-between gap-3">
                  <Link
                    href={`/objectifs/${objectif.id}`}
                    className="truncate font-sans text-sm text-encre hover:underline"
                  >
                    {objectif.titre}
                  </Link>
                  <span className="font-mono text-xs text-encre/70">{objectif.progression}%</span>
                </div>
                <div className="mt-2">
                  <BarreProgression
                    fraction={objectif.progression / 100}
                    couleur={COULEURS_OBJECTIFS[i % COULEURS_OBJECTIFS.length]}
                  />
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        <div>
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-titre text-lg text-encre">{t("prochainsEvenements")}</h2>
            <Link href="/calendrier" className="font-sans text-sm text-encre underline">
              {t("voirTout")}
            </Link>
          </div>
          {prochainsEvenements.length === 0 ? (
            <p className="mt-3 font-sans text-sm text-encre/75">{t("aucunEvenement")}</p>
          ) : (
            <ul className="mt-3 divide-y divide-encre/10">
              {prochainsEvenements.map((evenement) => (
                <li key={evenement.id} className="py-2">
                  <Link
                    href={`/calendrier/${evenement.id}`}
                    className="font-sans text-sm text-encre hover:underline"
                  >
                    {evenement.titre}
                  </Link>
                  <p className="font-mono text-xs text-encre/70">
                    {formatDate(evenement.debut, locale, { dateStyle: "long", timeStyle: "short" })}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div>
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-titre text-lg text-encre">{t("prochainesEcheances")}</h2>
            <Link href="/taches" className="font-sans text-sm text-encre underline">
              {t("voirTout")}
            </Link>
          </div>
          {prochainesTaches.length === 0 ? (
            <p className="mt-3 font-sans text-sm text-encre/75">{t("aucuneTache")}</p>
          ) : (
            <ul className="mt-3 divide-y divide-encre/10">
              {prochainesTaches.map((tache) => (
                <li key={tache.id} className="py-2">
                  <Link href={`/taches/${tache.id}`} className="font-sans text-sm text-encre hover:underline">
                    {tache.titre}
                  </Link>
                  {tache.echeance && (
                    <p className="font-mono text-xs text-encre/70">
                      {formatDate(tache.echeance, locale, { dateStyle: "long" })}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
