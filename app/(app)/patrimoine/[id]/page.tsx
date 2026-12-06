import { notFound } from "next/navigation";
import { getTranslations, getLocale } from "next-intl/server";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  updateActifPatrimonial,
  supprimerActifPatrimonial,
  ajouterValeurHistorique,
  supprimerValeurHistorique,
} from "@/lib/actions/patrimoine";
import { ActifForm } from "@/components/patrimoine/actif-form";
import { HistoriqueForm } from "@/components/patrimoine/historique-form";
import { BoutonSupprimer } from "@/components/forms/bouton-supprimer";
import { formatDate, formatEuros } from "@/lib/format";
import type { Locale } from "@/i18n/config";

export default async function ModifierActifPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await requireSession();
  const t = await getTranslations("app.patrimoine");
  const locale = (await getLocale()) as Locale;

  const actif = await prisma.actifPatrimonial.findFirst({
    where: { id, tenantId: session.tenantId },
    include: { historique: { orderBy: { date: "desc" } } },
  });

  if (!actif) {
    notFound();
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-titre text-2xl text-encre">{t("modifierTitre")}</h1>
        <form action={supprimerActifPatrimonial.bind(null, actif.id)}>
          <BoutonSupprimer confirmMessage={t("confirmSuppression")} />
        </form>
      </div>
      <ActifForm
        actif={{ ...actif, valeurActuelle: actif.valeurActuelle?.toString() ?? null }}
        action={updateActifPatrimonial.bind(null, actif.id)}
      />

      <h2 className="mt-10 font-titre text-lg text-encre">{t("historique")}</h2>
      <HistoriqueForm action={ajouterValeurHistorique.bind(null, actif.id)} />

      {actif.historique.length === 0 ? (
        <p className="mt-4 font-sans text-sm text-encre/75">{t("emptyHistorique")}</p>
      ) : (
        <ul className="mt-4 divide-y divide-encre/10">
          {actif.historique.map((entree) => (
            <li key={entree.id} className="flex items-center justify-between gap-3 py-3">
              <span className="font-mono text-xs text-encre/70">
                {formatDate(entree.date, locale, { dateStyle: "long" })}
              </span>
              <div className="flex items-center gap-4">
                <span className="font-mono text-sm text-encre">
                  {formatEuros(Number(entree.valeur), locale)}
                </span>
                <form action={supprimerValeurHistorique.bind(null, actif.id, entree.id)}>
                  <BoutonSupprimer confirmMessage={t("confirmSuppressionValeur")} />
                </form>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
