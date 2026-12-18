import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import {
  ListChecks,
  Wallet,
  Home,
  HeartPulse,
  FileText,
  Link2,
  BarChart3,
  Landmark,
  Send,
  Building2,
  Users,
  CalendarDays,
  HandCoins,
  UserCog,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { LISTE_PLANS } from "@/lib/plans";
import { TrustBadges } from "@/components/public/trust-badges";
import { CompteurAnime } from "@/components/public/compteur-anime";
import { SectionBadge } from "@/components/public/section-badge";
import { FeatureIcon } from "@/components/public/feature-icon";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("public.accueil");
  return {
    title: `${t("titre")} ${t("titreSuite")}`,
    description: t("metaDescription"),
  };
}

const CLES_FONCTIONNALITES = [
  "devisFactures",
  "chaine",
  "comptabilite",
  "franchise",
  "envoi",
  "multiEntreprise",
] as const;

const CLES_FONCTIONNALITES_ASSOCIATION = ["membres", "reunions", "finances", "equipe"] as const;

const CLES_FONCTIONNALITES_PERSONNEL = ["organisation", "finances", "famille", "sante"] as const;

const CLES_FAQ = ["gratuit", "plusieursEspaces", "donnees", "export", "resiliation"] as const;

const ICONES_PERSONNEL: Record<(typeof CLES_FONCTIONNALITES_PERSONNEL)[number], LucideIcon> = {
  organisation: ListChecks,
  finances: Wallet,
  famille: Home,
  sante: HeartPulse,
};

const ICONES_ENTREPRISE: Record<(typeof CLES_FONCTIONNALITES)[number], LucideIcon> = {
  devisFactures: FileText,
  chaine: Link2,
  comptabilite: BarChart3,
  franchise: Landmark,
  envoi: Send,
  multiEntreprise: Building2,
};

const ICONES_ASSOCIATION: Record<(typeof CLES_FONCTIONNALITES_ASSOCIATION)[number], LucideIcon> = {
  membres: Users,
  reunions: CalendarDays,
  finances: HandCoins,
  equipe: UserCog,
};

export default async function AccueilPage() {
  const session = await getSession();
  if (session) {
    redirect("/tableau-de-bord");
  }

  const t = await getTranslations("public.accueil");
  const tPlans = await getTranslations("plans");
  const [nbDocuments, nbEspaces] = await Promise.all([
    prisma.document.count(),
    prisma.tenant.count(),
  ]);

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: CLES_FAQ.map((cle) => ({
      "@type": "Question",
      name: t(`faq.${cle}.question`),
      acceptedAnswer: { "@type": "Answer", text: t(`faq.${cle}.reponse`) },
    })),
  };

  return (
    <main>
      {/* Schéma FAQPage : rich snippet Google pour les questions ci-dessous
          (section "faqTitre" plus bas). */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <section className="relative overflow-hidden">
        <div className="absolute inset-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/hero-bureau.webp"
            alt=""
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#17233b] via-[#17233b]/80 to-[#17233b]/40" />
        </div>

        <div className="relative mx-auto max-w-3xl px-6 pb-20 pt-24 text-center lg:pb-28 lg:pt-32">
          <h1 className="font-titre text-4xl text-white sm:text-5xl">
            {t("titre")}
            <br className="hidden sm:block" /> {t("titreSuite")}
          </h1>
          <p className="mx-auto mt-5 max-w-2xl font-sans text-base text-white/80">
            {t("description")}
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/inscription"
              className="rounded-sm bg-white px-6 py-3 font-sans text-sm font-medium text-[#17233b] transition-transform hover:-translate-y-0.5 hover:bg-white/90"
            >
              {t("creerCompteGratuit")}
            </Link>
            <Link
              href="/tarifs"
              className="rounded-sm border border-white/40 px-6 py-3 font-sans text-sm text-white transition-colors hover:bg-white/10"
            >
              {t("voirTarifs")}
            </Link>
          </div>
          <p className="mt-4 font-sans text-xs text-white/70">{t("aucuneCarteBancaire")}</p>
        </div>

        <div className="relative border-t border-white/10 px-6 py-6">
          <TrustBadges />
        </div>
      </section>

      <section className="border-t border-encre/10 py-16">
        <div className="mx-auto max-w-5xl px-6">
          <div className="text-center">
            <SectionBadge accent="personnel">{t("badgePersonnel")}</SectionBadge>
            <h2 className="mt-3 font-titre text-2xl text-encre">
              {t("personnelTitreAvant")}{" "}
              <span className="text-accentPersonnel">{t("personnelTitreAccent")}</span>
            </h2>
            <p className="mx-auto mt-2 max-w-2xl font-sans text-sm text-encre/70">
              {t("personnelDescription")}
            </p>
          </div>
          <div className="mt-10 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {CLES_FONCTIONNALITES_PERSONNEL.map((cle) => (
              <div
                key={cle}
                className="h-full rounded-sm p-5 transition-all duration-300 hover:-translate-y-1 hover:bg-surface hover:shadow-xl hover:shadow-encre/10"
              >
                <FeatureIcon icon={ICONES_PERSONNEL[cle]} accent="personnel" />
                <h3 className="mt-3 font-titre text-lg text-encre">
                  {t(`personnelFonctionnalites.${cle}.titre`)}
                </h3>
                <p className="mt-2 font-sans text-sm text-encre/70">
                  {t(`personnelFonctionnalites.${cle}.description`)}
                </p>
              </div>
            ))}
          </div>
          <p className="mt-8 text-center font-sans text-sm text-encre/70">{t("personnelNote")}</p>
        </div>
      </section>

      <section className="border-t border-encre/10 bg-surface/60 py-16">
        <div className="mx-auto max-w-5xl px-6">
          <div className="text-center">
            <SectionBadge accent="entreprise">{t("badgeEntreprise")}</SectionBadge>
            <h2 className="mt-3 font-titre text-2xl text-encre">
              {t("fonctionnalitesTitreAvant")}{" "}
              <span className="text-accentEntreprise">{t("fonctionnalitesTitreAccent")}</span>
            </h2>
          </div>
          <div className="mt-10 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {CLES_FONCTIONNALITES.map((cle) => (
              <div
                key={cle}
                className="h-full rounded-sm p-5 transition-all duration-300 hover:-translate-y-1 hover:bg-surface hover:shadow-xl hover:shadow-encre/10"
              >
                <FeatureIcon icon={ICONES_ENTREPRISE[cle]} accent="entreprise" />
                <h3 className="mt-3 font-titre text-lg text-encre">
                  {t(`fonctionnalites.${cle}.titre`)}
                </h3>
                <p className="mt-2 font-sans text-sm text-encre/70">
                  {t(`fonctionnalites.${cle}.description`)}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-encre/10 bg-surface/60 py-16">
        <div className="mx-auto max-w-5xl px-6">
          <div className="text-center">
            <SectionBadge accent="association">{t("badgeAssociation")}</SectionBadge>
            <h2 className="mt-3 font-titre text-2xl text-encre">
              {t("associationTitreAvant")}{" "}
              <span className="text-accentAssociation">{t("associationTitreAccent")}</span>
            </h2>
            <p className="mx-auto mt-2 max-w-2xl font-sans text-sm text-encre/70">
              {t("associationDescription")}
            </p>
          </div>
          <div className="mt-10 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {CLES_FONCTIONNALITES_ASSOCIATION.map((cle) => (
              <div
                key={cle}
                className="h-full rounded-sm p-5 transition-all duration-300 hover:-translate-y-1 hover:bg-surface hover:shadow-xl hover:shadow-encre/10"
              >
                <FeatureIcon icon={ICONES_ASSOCIATION[cle]} accent="association" />
                <h3 className="mt-3 font-titre text-lg text-encre">
                  {t(`associationFonctionnalites.${cle}.titre`)}
                </h3>
                <p className="mt-2 font-sans text-sm text-encre/70">
                  {t(`associationFonctionnalites.${cle}.description`)}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-encre py-16">
        <div className="mx-auto max-w-3xl px-6 text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-ivoire/10 px-3 py-1 font-sans text-xs font-medium text-ivoire/90">
            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-current" />
            {t("badgeConfiance")}
          </span>
          <div className="mt-8 grid grid-cols-1 gap-8 sm:grid-cols-2">
            <div>
              <p className="font-mono text-4xl text-ivoire">
                <CompteurAnime valeur={nbDocuments} suffixe="+" />
              </p>
              <p className="mt-2 font-sans text-sm text-ivoire/70">{t("statDocuments")}</p>
            </div>
            <div>
              <p className="font-mono text-4xl text-ivoire">
                <CompteurAnime valeur={nbEspaces} suffixe="+" />
              </p>
              <p className="mt-2 font-sans text-sm text-ivoire/70">{t("statEspaces")}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16">
        <div className="mx-auto max-w-4xl px-6 text-center">
          <SectionBadge>{t("badgeTarifs")}</SectionBadge>
          <h2 className="mt-3 font-titre text-2xl text-encre">{t("tarifsTitre")}</h2>
          <p className="mt-2 font-sans text-sm text-encre/70">{t("tarifsDescription")}</p>
          <div className="mx-auto mt-10 grid max-w-xl grid-cols-1 gap-6 sm:grid-cols-2">
            {LISTE_PLANS.map((plan) => {
              const populaire = plan.id === "starter";
              return (
                <div
                  key={plan.id}
                  className={`relative flex h-full flex-col rounded-sm border p-6 text-left transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-encre/10 ${
                    populaire
                      ? "border-encre bg-surface hover:border-encre"
                      : "border-encre/20 bg-surface/70 hover:border-encre/40"
                  }`}
                >
                  {populaire && (
                    <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-encre px-3 py-1 font-sans text-xs font-medium text-ivoire">
                      {t("populaire")}
                    </span>
                  )}
                  <h3 className="font-titre text-xl text-encre">{tPlans(`${plan.id}.label`)}</h3>
                  <p className="mt-2 font-mono text-2xl text-encre">
                    {plan.prixMensuel === 0 ? "0 €" : `${plan.prixMensuel} €`}
                    <span className="font-sans text-sm text-encre/75"> / mois</span>
                  </p>
                  {plan.id !== "gratuit" && (
                    <p className="mt-1 font-sans text-xs text-encre/70">{t("essaiGratuitBadge")}</p>
                  )}
                  <Link
                    href={`/inscription?plan=${plan.id}`}
                    className={`mt-4 rounded-sm border px-4 py-2 text-center font-sans text-sm ${
                      populaire
                        ? "border-encre bg-encre text-ivoire hover:bg-encre-light"
                        : "border-encre/30 text-encre hover:bg-encre/5"
                    }`}
                  >
                    {t("choisir", { plan: tPlans(`${plan.id}.label`) })}
                  </Link>
                </div>
              );
            })}
          </div>
          <Link href="/tarifs" className="mt-6 inline-block font-sans text-sm text-encre underline">
            {t("comparerPlans")}
          </Link>
          <p className="mt-3 font-sans text-sm text-encre/70">
            {t("associationNotePart1")}
            <Link href="/tarifs" className="underline">
              {t("associationNoteLien")}
            </Link>
            {t("associationNotePart2")}
          </p>
          <p className="mt-1 font-sans text-sm text-encre/70">
            {t("personnelNotePart1")}
            <Link href="/inscription?type=particulier" className="underline">
              {t("personnelNoteLien")}
            </Link>
            {t("personnelNotePart2")}
          </p>
        </div>
      </section>

      <section className="border-t border-encre/10 py-16">
        <div className="mx-auto max-w-2xl px-6">
          <h2 className="text-center font-titre text-2xl text-encre">{t("faqTitre")}</h2>
          <div className="mt-8 divide-y divide-encre/10">
            {CLES_FAQ.map((cle) => (
              <details key={cle} className="group py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-sans text-sm font-medium text-encre">
                  {t(`faq.${cle}.question`)}
                  <span className="shrink-0 text-encre/50 transition-transform group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="mt-2 font-sans text-sm text-encre/70">{t(`faq.${cle}.reponse`)}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-encre/10 bg-encre py-16">
        <div className="mx-auto max-w-2xl px-6 text-center">
          <h2 className="font-titre text-2xl text-ivoire">{t("ctaTitre")}</h2>
          <p className="mt-2 font-sans text-sm text-ivoire/70">{t("ctaDescription")}</p>
          <Link
            href="/inscription"
            className="mt-6 inline-block rounded-sm bg-ivoire px-6 py-3 font-sans text-sm font-medium text-encre transition-transform hover:-translate-y-0.5 hover:bg-ivoire/90"
          >
            {t("creerCompte")}
          </Link>
        </div>
      </section>
    </main>
  );
}
