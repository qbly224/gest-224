import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/config";
import { BoutonSupprimer } from "@/components/forms/bouton-supprimer";
import { FormulaireCle, FormulaireWebhook, Secret } from "@/components/integrations/formulaires";
import { basculerWebhook, revoquerCle, supprimerWebhook, testerWebhook } from "@/lib/actions/integrations";
import { dechiffrer } from "@/lib/crypto-sensible";
import { formatDate } from "@/lib/format";
import { exigerIntegrations } from "@/lib/integrations/acces";
import { prisma } from "@/lib/prisma";
import { EVENEMENTS, evenementsPour } from "@/lib/webhooks/evenements";
import { CLES_MAX, CONSERVATION_JOURS, WEBHOOKS_MAX } from "@/lib/webhooks/regles";

const carte = "mt-8 rounded-sm border border-encre/15 bg-surface p-6 shadow-sm";
const bouton = "rounded-sm border border-encre/30 px-3 py-1.5 font-sans text-sm text-encre hover:bg-encre/5";

export default async function IntegrationsPage() {
  const session = await exigerIntegrations();
  const t = await getTranslations("app.integrations");
  const locale = (await getLocale()) as Locale;
  const langue = locale === "en" ? 1 : 0;
  const [cles, webhooks, livraisons] = await Promise.all([
    prisma.cleApi.findMany({ where: { tenantId: session.tenantId }, orderBy: { createdAt: "desc" } }),
    prisma.pointWebhook.findMany({ where: { tenantId: session.tenantId }, orderBy: { createdAt: "asc" } }),
    prisma.livraisonWebhook.findMany({
      where: { webhook: { tenantId: session.tenantId } },
      select: {
        id: true,
        evenement: true,
        statut: true,
        tentatives: true,
        codeReponse: true,
        erreur: true,
        createdAt: true,
        webhook: { select: { url: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 20,
    }),
  ]);
  const libelle = (nom: string) => EVENEMENTS.find((e) => e.nom === nom)?.doc[langue] ?? t("evenementTest");
  const quand = (d: Date) => formatDate(d, locale, { dateStyle: "short", timeStyle: "short", timeZone: "Europe/Paris" });

  return (
    <div className="max-w-4xl">
      <h1 className="font-titre text-2xl text-encre">{t("titre")}</h1>
      <p className="mt-1 font-sans text-sm text-encre/70">
        {t("description")}{" "}
        <Link href="/developpeurs" className="text-encre underline">
          {t("lienDocumentation")}
        </Link>
      </p>

      <section className={carte}>
        <h2 className="font-titre text-lg text-encre">{t("clesTitre")}</h2>
        <p className="mb-4 mt-1 font-sans text-sm text-encre/70">{t("clesDescription")}</p>
        <FormulaireCle />
        {cles.length > 0 && (
          <ul className="mt-6 divide-y divide-encre/10 border-t border-encre/15">
            {cles.map((c) => (
              <li key={c.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div className="min-w-0 font-sans text-sm">
                  <p className="break-words font-medium text-encre">
                    {c.nom} <span className="font-mono text-xs font-normal text-encre/70">{c.prefixe}…</span>
                  </p>
                  <p className="text-encre/70">
                    {c.ecriture ? t("ecriture") : t("lecture")}
                    {" · "}
                    {c.derniereUtilisation
                      ? t("derniereUtilisation", { date: quand(c.derniereUtilisation) })
                      : t("jamaisUtilisee")}
                  </p>
                </div>
                <form action={revoquerCle.bind(null, c.id)}>
                  <BoutonSupprimer confirmMessage={t("revoquerConfirmation", { nom: c.nom })} label={t("revoquer")} />
                </form>
              </li>
            ))}
          </ul>
        )}
        <p className="mt-4 font-sans text-xs text-encre/70">{t("clesNote", { max: CLES_MAX })}</p>
      </section>

      <section className={carte}>
        <h2 className="font-titre text-lg text-encre">{t("webhooksTitre")}</h2>
        <p className="mb-4 mt-1 font-sans text-sm text-encre/70">{t("webhooksDescription")}</p>
        {webhooks.map((w) => (
          <article key={w.id} className="mb-4 rounded-sm border border-encre/15 p-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <h3 className="min-w-0 break-all font-mono text-sm text-encre">{w.url}</h3>
              <span className={`font-sans text-xs font-medium ${w.actif ? "text-encre/70" : "text-red-700"}`}>
                {w.actif ? t("actif") : t("suspendu")}
              </span>
            </div>
            <p className="mt-1 font-sans text-sm text-encre/70">{w.evenements.map(libelle).join(", ")}</p>
            <div className="mt-3">
              <Secret id={`secret-${w.id}`} libelle={t("secret")} valeur={dechiffrer(w.secretChiffre)} />
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <form action={testerWebhook.bind(null, w.id)}>
                <button type="submit" className={bouton}>
                  {t("tester")}
                </button>
              </form>
              <form action={basculerWebhook.bind(null, w.id)}>
                <button type="submit" className={bouton}>
                  {w.actif ? t("suspendre") : t("reactiver")}
                </button>
              </form>
              <form action={supprimerWebhook.bind(null, w.id)}>
                <BoutonSupprimer confirmMessage={t("supprimerConfirmation")} label={t("supprimer")} />
              </form>
            </div>
          </article>
        ))}
        {webhooks.length < WEBHOOKS_MAX ? (
          <FormulaireWebhook
            key={webhooks.length}
            evenements={evenementsPour(session.typeCompte).map((e) => ({ nom: e.nom, libelle: e.doc[langue] }))}
          />
        ) : (
          <p className="font-sans text-sm text-encre/70">{t("webhooksMax", { max: WEBHOOKS_MAX })}</p>
        )}
      </section>

      {livraisons.length > 0 && (
        <section className={carte}>
          <h2 className="font-titre text-lg text-encre">{t("livraisonsTitre")}</h2>
          <p className="mt-1 font-sans text-sm text-encre/70">
            {t("livraisonsDescription", { jours: CONSERVATION_JOURS })}
          </p>
          <ul className="mt-4 divide-y divide-encre/10 border-t border-encre/15">
            {livraisons.map((l) => (
              <li key={l.id} className="flex flex-wrap justify-between gap-x-4 gap-y-1 py-2 font-sans text-sm">
                <div className="min-w-0">
                  <p className="text-encre">{libelle(l.evenement)}</p>
                  <p className="break-all text-xs text-encre/70">
                    {quand(l.createdAt)} · {new URL(l.webhook.url).host}
                  </p>
                </div>
                <p className={l.statut === "echec" ? "text-red-700" : "text-encre/75"}>
                  {t(`statuts.${l.statut}`, { tentatives: l.tentatives })}
                  {l.statut !== "livree" && (l.erreur || l.codeReponse) && (
                    <span className="block text-xs">{l.erreur ?? t("code", { code: l.codeReponse! })}</span>
                  )}
                </p>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
