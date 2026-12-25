import Link from "next/link";
import { getTranslations, getLocale } from "next-intl/server";
import { requireSession } from "@/lib/auth";
import { exigerAcces } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";
import { compterDocumentsMoisCourant } from "@/lib/documents/usage";
import { compterDepensesMoisCourant } from "@/lib/comptabilite/agregats";
import { LISTE_PLANS, limitesEffectives } from "@/lib/plans";
import {
  choisirPlanPaye,
  demanderPlanEspeces,
  annulerAbonnement,
  ouvrirPortailFacturation,
} from "@/lib/actions/paiement";
import { prochainCinqDuMois } from "@/lib/paiement-echec";
import { formatDate } from "@/lib/format";
import type { Locale } from "@/i18n/config";

export default async function AbonnementPage({
  searchParams,
}: {
  searchParams: Promise<{ paiement?: string }>;
}) {
  const session = await requireSession();
  exigerAcces(session.role, "abonnement");
  const t = await getTranslations("app.abonnement");
  const locale = (await getLocale()) as Locale;
  const { paiement } = await searchParams;

  const tenant = await prisma.tenant.findUniqueOrThrow({ where: { id: session.tenantId } });
  const estAssociation = tenant.typeCompte === "association";

  const [nbClientsOuMembres, nbDocumentsCeMois, nbDepensesCeMois] = await Promise.all([
    estAssociation
      ? prisma.membre.count({ where: { tenantId: session.tenantId, actif: true } })
      : prisma.client.count({ where: { tenantId: session.tenantId } }),
    compterDocumentsMoisCourant(session.tenantId),
    compterDepensesMoisCourant(session.tenantId),
  ]);

  const planActuel = limitesEffectives(tenant);

  return (
    <div>
      <h1 className="font-titre text-2xl text-encre">{t("titre")}</h1>
      <p className="mt-1 font-sans text-sm text-encre/70">
        {t("planActuelLabel")} <span className="font-medium text-encre">{planActuel.label}</span>{" "}
        {planActuel.prixMensuel > 0
          ? t("prixSuffix", { prix: planActuel.prixMensuel })
          : t("gratuitSuffix")}
        . {t("descriptionPaiement")}
      </p>

      {paiement === "succes" && (
        <p className="mt-4 rounded-sm bg-encre/10 px-3 py-2 font-sans text-sm text-encre">
          {t("paiementSucces")}
        </p>
      )}
      {paiement === "annule" && (
        <p className="mt-4 rounded-sm bg-red-50 px-3 py-2 font-sans text-sm text-red-700">
          {t("paiementAnnule")}
        </p>
      )}

      {tenant.plan !== "gratuit" && !tenant.paiementValide && (
        <p className="mt-4 rounded-sm bg-red-50 px-3 py-2 font-sans text-sm text-red-700">
          {tenant.paiementEnEchecDepuis ? t("paiementBloqueEchec") : t("paiementEnAttente")}
        </p>
      )}

      {tenant.plan !== "gratuit" && tenant.paiementValide && tenant.paiementEnEchecDepuis && (
        <p className="mt-4 rounded-sm bg-amber-50 px-3 py-2 font-sans text-sm text-amber-800">
          {t("paiementEnEchec", {
            date: formatDate(prochainCinqDuMois(tenant.paiementEnEchecDepuis), locale, {
              dateStyle: "long",
            }),
          })}
        </p>
      )}

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        {!estAssociation && (
          <div className="rounded-sm border border-encre/15 bg-surface shadow-sm p-6">
            <p className="font-mono text-2xl text-encre">
              {nbDocumentsCeMois}
              {planActuel.limiteDocumentsParMois !== null && (
                <span className="text-encre/70"> / {planActuel.limiteDocumentsParMois}</span>
              )}
            </p>
            <p className="mt-1 font-sans text-sm text-encre/70">{t("documentsCeMois")}</p>
          </div>
        )}
        <div className="rounded-sm border border-encre/15 bg-surface shadow-sm p-6">
          <p className="font-mono text-2xl text-encre">
            {nbClientsOuMembres}
            {(estAssociation ? planActuel.limiteMembres : planActuel.limiteClients) !== null && (
              <span className="text-encre/70">
                {" "}
                / {estAssociation ? planActuel.limiteMembres : planActuel.limiteClients}
              </span>
            )}
          </p>
          <p className="mt-1 font-sans text-sm text-encre/70">
            {estAssociation ? t("membresEnregistres") : t("clientsEnregistres")}
          </p>
        </div>
        {planActuel.limiteDepensesParMois !== 0 && (
          <div className="rounded-sm border border-encre/15 bg-surface shadow-sm p-6">
            <p className="font-mono text-2xl text-encre">
              {nbDepensesCeMois}
              {planActuel.limiteDepensesParMois !== null && (
                <span className="text-encre/70"> / {planActuel.limiteDepensesParMois}</span>
              )}
            </p>
            <p className="mt-1 font-sans text-sm text-encre/70">{t("depensesCeMois")}</p>
          </div>
        )}
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-4">
        {planActuel.rapportComplet && (
          <p className="font-sans text-sm text-encre">
            {t("accesRapport")}{" "}
            <Link href="/rapport" className="underline">
              {t("rapportComplet")}
            </Link>
            .
          </p>
        )}
        {tenant.stripeCustomerId && (
          <form action={ouvrirPortailFacturation}>
            <button type="submit" className="font-sans text-sm text-encre underline">
              {t("gererPaiement")}
            </button>
          </form>
        )}
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2">
        {LISTE_PLANS.map((plan) => {
          const estActuel = plan.id === tenant.plan;
          return (
            <div
              key={plan.id}
              className={`flex flex-col rounded-sm border p-6 ${
                estActuel ? "border-encre bg-encre/5" : "border-encre/15 bg-surface shadow-sm"
              }`}
            >
              <div className="flex items-center justify-between">
                <h2 className="font-titre text-xl text-encre">{plan.label}</h2>
                {estActuel && (
                  <span className="font-mono text-xs uppercase text-encre/75">
                    {t("planActuelBadge")}
                  </span>
                )}
              </div>
              <p className="mt-2 font-mono text-2xl text-encre">
                {plan.prixMensuel === 0 ? "0 €" : `${plan.prixMensuel} €`}
                <span className="font-sans text-sm text-encre/75"> {t("parMois")}</span>
              </p>
              <ul className="mt-4 flex-1 space-y-2 font-sans text-sm text-encre/80">
                {plan.fonctionnalites.map((f) => (
                  <li key={f} className="flex gap-2">
                    <span className="text-encre/70">-</span>
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
              {plan.id === "gratuit" ? (
                <form action={annulerAbonnement} className="mt-6">
                  <button
                    type="submit"
                    disabled={estActuel}
                    className="w-full rounded-sm border border-encre/30 px-4 py-2 font-sans text-sm text-encre hover:bg-encre/5 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    {estActuel ? t("planActuelBadge") : t("repasserGratuit")}
                  </button>
                </form>
              ) : estActuel ? (
                <button
                  type="button"
                  disabled
                  className="mt-6 w-full rounded-sm bg-encre px-4 py-2 font-sans text-sm font-medium text-ivoire opacity-40"
                >
                  {t("planActuelBadge")}
                </button>
              ) : (
                <div className="mt-6 space-y-2">
                  <form action={choisirPlanPaye}>
                    <input type="hidden" name="plan" value={plan.id} />
                    <button
                      type="submit"
                      className="w-full rounded-sm bg-encre px-4 py-2 font-sans text-sm font-medium text-ivoire hover:bg-encre-light"
                    >
                      {t("payerCarte")}
                    </button>
                  </form>
                  <form action={demanderPlanEspeces}>
                    <input type="hidden" name="plan" value={plan.id} />
                    <button
                      type="submit"
                      className="w-full rounded-sm border border-encre/30 px-4 py-2 font-sans text-sm text-encre hover:bg-encre/5"
                    >
                      {t("payerEspeces")}
                    </button>
                  </form>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
