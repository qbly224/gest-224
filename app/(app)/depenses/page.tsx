import Link from "next/link";
import { Wallet } from "lucide-react";
import { getTranslations, getLocale } from "next-intl/server";
import { requireSession } from "@/lib/auth";
import { exigerAcces } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";
import { supprimerDepense } from "@/lib/actions/comptabilite";
import { validerBudgetCategorie } from "@/lib/actions/budget-personnel";
import { calculerAgregatsFinancesPersonnelles } from "@/lib/comptabilite/agregats-personnels";
import { GraphiqueDepensesPersonnelles } from "@/components/dashboard/graphique-depenses-personnelles";
import { BarreProgression } from "@/components/dashboard/mini-charts";
import { BoutonSupprimer } from "@/components/forms/bouton-supprimer";
import { EmptyState } from "@/components/ui/empty-state";
import { SuggestionBanner } from "@/components/app/suggestion-banner";
import { formatEuros, formatDate } from "@/lib/format";
import type { Locale } from "@/i18n/config";

const COULEURS_CATEGORIES = ["#3446A5", "#187B6D", "#A65B18", "#8B5CF6", "#DC2626", "#64748B"];

export default async function DepensesPage() {
  const session = await requireSession();
  exigerAcces(session.role, "depenses");
  const t = await getTranslations("app.depenses");
  const tCommun = await getTranslations("commun");
  const locale = (await getLocale()) as Locale;
  const [tenant, depenses] = await Promise.all([
    prisma.tenant.findUniqueOrThrow({
      where: { id: session.tenantId },
      select: { typeCompte: true, suggestionsMasquees: true },
    }),
    prisma.depense.findMany({
      where: { tenantId: session.tenantId },
      orderBy: { date: "desc" },
    }),
  ]);

  const agregats =
    tenant.typeCompte === "particulier"
      ? await calculerAgregatsFinancesPersonnelles(session.tenantId, 6, locale)
      : null;

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-titre text-2xl text-encre">{t("titre")}</h1>
        <div className="flex items-center gap-2">
          <a
            href="/api/export/depenses"
            className="rounded-sm border border-encre/30 px-4 py-2 font-sans text-sm text-encre hover:bg-encre/5"
          >
            {tCommun("exporterCsv")}
          </a>
          <Link
            href="/depenses/nouveau"
            className="rounded-sm bg-encre px-4 py-2 font-sans text-sm font-medium text-ivoire hover:bg-encre-light"
          >
            {t("nouveauBouton")}
          </Link>
        </div>
      </div>

      {agregats && (
        <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-5">
          <div className="rounded-sm border border-encre/15 bg-surface shadow-sm p-5 lg:col-span-1">
            <p className="font-sans text-sm text-encre/75">{t("ceMois")}</p>
            <p className="mt-1 font-mono text-2xl text-encre">
              {formatEuros(agregats.totalMoisCourant, locale)}
            </p>
            {agregats.totalMoisPrecedent > 0 && (
              <p
                className={`mt-1 font-sans text-xs ${
                  agregats.totalMoisCourant > agregats.totalMoisPrecedent
                    ? "text-red-700"
                    : "text-encre/60"
                }`}
              >
                {agregats.totalMoisCourant > agregats.totalMoisPrecedent ? "+" : ""}
                {Math.round(
                  ((agregats.totalMoisCourant - agregats.totalMoisPrecedent) /
                    agregats.totalMoisPrecedent) *
                    100
                )}
                % {t("vsMoisDernier")}
              </p>
            )}
          </div>

          <div className="rounded-sm border border-encre/15 bg-surface shadow-sm p-5 lg:col-span-2">
            <p className="font-sans text-sm text-encre/75">{t("evolutionMensuelle")}</p>
            <div className="mt-2">
              <GraphiqueDepensesPersonnelles mois={agregats.mois} />
            </div>
          </div>

          {agregats.parCategorie.length > 0 && (
            <div className="rounded-sm border border-encre/15 bg-surface shadow-sm p-5 lg:col-span-2">
              <p className="font-sans text-sm text-encre/75">{t("parCategorie")}</p>
              <ul className="mt-3 space-y-2">
                {agregats.parCategorie.map((c, i) => (
                  <li key={c.categorie}>
                    <div className="flex items-center justify-between font-sans text-xs text-encre/80">
                      <span>{c.categorie}</span>
                      <span className="font-mono">{formatEuros(c.montant, locale)}</span>
                    </div>
                    <div className="mt-1">
                      <BarreProgression
                        fraction={c.montant / agregats.parCategorie[0].montant}
                        couleur={COULEURS_CATEGORIES[i % COULEURS_CATEGORIES.length]}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {agregats && agregats.suggestionsBudget.length > 0 && (
        <SuggestionBanner
          cle="finances-budget"
          masquees={tenant.suggestionsMasquees}
          className="mt-4 rounded-sm border border-encre/15 bg-surface shadow-sm p-5"
        >
          <p className="font-sans text-sm text-encre/75">{t("suggestionsBudgetTitre")}</p>
          <ul className="mt-3 space-y-3">
            {agregats.suggestionsBudget.map((s) => (
              <li key={s.categorie}>
                <div className="flex items-center justify-between font-sans text-xs text-encre/80">
                  <span>{s.categorie}</span>
                  <span className="font-mono">
                    {formatEuros(s.depenseMoisCourant, locale)} / {formatEuros(s.budgetSuggere, locale)}
                  </span>
                </div>
                <div className="mt-1">
                  <BarreProgression
                    fraction={s.fraction}
                    couleur={s.fraction >= 1 ? "#DC2626" : s.fraction >= 0.9 ? "#A65B18" : "#187B6D"}
                  />
                </div>
                <div className="mt-0.5 flex items-center justify-between">
                  {s.fraction >= 1 ? (
                    <p className="font-sans text-[11px] text-red-700">{t("suggestionBudgetDepasse")}</p>
                  ) : (
                    <span />
                  )}
                  {s.valide ? (
                    <span className="font-sans text-[11px] text-accentPersonnel">{t("budgetValide")}</span>
                  ) : (
                    <form action={validerBudgetCategorie.bind(null, s.categorie, s.budgetSuggere)}>
                      <button type="submit" className="font-sans text-[11px] underline hover:no-underline">
                        {t("validerBudget")}
                      </button>
                    </form>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </SuggestionBanner>
      )}

      {depenses.length === 0 ? (
        <EmptyState icon={Wallet} titre={t("emptyDefault")} description={t("emptyConseil")} />
      ) : (
        <div className="mt-6 overflow-x-auto">
        <table className="w-full min-w-[520px] border-collapse font-sans text-sm">
          <thead>
            <tr className="border-b border-encre/20 text-left text-encre/75">
              <th className="py-2 font-medium">{t("colDate")}</th>
              <th className="py-2 font-medium">{t("colLibelle")}</th>
              <th className="py-2 font-medium">{t("colCategorie")}</th>
              <th className="py-2 text-right font-medium">{t("colMontant")}</th>
              <th className="py-2" />
            </tr>
          </thead>
          <tbody>
            {depenses.map((d) => (
              <tr key={d.id} className="border-b border-encre/10">
                <td className="py-3 font-mono text-encre/70">{formatDate(d.date, locale)}</td>
                <td className="py-3 text-encre">
                  <Link href={`/depenses/${d.id}/modifier`} className="hover:underline">
                    {d.libelle}
                  </Link>
                </td>
                <td className="py-3 text-encre/70">{d.categorie ?? "-"}</td>
                <td className="py-3 text-right font-mono text-encre">
                  {formatEuros(Number(d.montant), locale)}
                </td>
                <td className="py-3 text-right">
                  <form action={supprimerDepense.bind(null, d.id)}>
                    <BoutonSupprimer
                      confirmMessage={t("confirmSuppression", { libelle: d.libelle })}
                    />
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        </div>
      )}
    </div>
  );
}
