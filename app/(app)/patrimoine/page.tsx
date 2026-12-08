import Link from "next/link";
import { LineChart } from "lucide-react";
import { getTranslations, getLocale } from "next-intl/server";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatEuros } from "@/lib/format";
import { BarreProgression, MiniLigne } from "@/components/dashboard/mini-charts";
import { EmptyState } from "@/components/ui/empty-state";
import type { Locale } from "@/i18n/config";
import type { TypeActifPatrimonial } from "@prisma/client";

const COULEURS_PAR_TYPE: Record<TypeActifPatrimonial, string> = {
  epargne: "#3446A5",
  placement: "#187B6D",
  immobilier: "#A65B18",
  autre: "#64748B",
};

export default async function PatrimoinePage() {
  const session = await requireSession();
  const t = await getTranslations("app.patrimoine");
  const locale = (await getLocale()) as Locale;

  const actifs = await prisma.actifPatrimonial.findMany({
    where: { tenantId: session.tenantId },
    orderBy: { createdAt: "desc" },
  });

  const historiques = await prisma.valeurHistoriquePatrimoine.findMany({
    where: { actifId: { in: actifs.map((a) => a.id) } },
    orderBy: { date: "asc" },
  });
  const historiqueParActif = new Map<string, number[]>();
  for (const h of historiques) {
    historiqueParActif.set(h.actifId, [...(historiqueParActif.get(h.actifId) ?? []), Number(h.valeur)]);
  }

  const total = actifs.reduce((somme, actif) => somme + Number(actif.valeurActuelle ?? 0), 0);

  const parType = new Map<TypeActifPatrimonial, number>();
  for (const actif of actifs) {
    parType.set(actif.type, (parType.get(actif.type) ?? 0) + Number(actif.valeurActuelle ?? 0));
  }
  const repartition = [...parType.entries()]
    .filter(([, montant]) => montant > 0)
    .sort((a, b) => b[1] - a[1]);

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-titre text-2xl text-encre">{t("titre")}</h1>
        <Link
          href="/patrimoine/nouveau"
          className="rounded-sm bg-encre px-4 py-2 font-sans text-sm font-medium text-ivoire hover:bg-encre-light"
        >
          {t("nouveauBouton")}
        </Link>
      </div>

      {actifs.length > 0 && (
        <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="rounded-sm border border-encre/15 bg-surface shadow-sm p-5">
            <p className="font-sans text-sm text-encre/75">{t("totalEstime")}</p>
            <p className="mt-1 font-mono text-2xl text-encre">{formatEuros(total, locale)}</p>
          </div>
          {repartition.length > 0 && (
            <div className="rounded-sm border border-encre/15 bg-surface shadow-sm p-5">
              <p className="font-sans text-sm text-encre/75">{t("repartition")}</p>
              <ul className="mt-3 space-y-2">
                {repartition.map(([type, montant]) => (
                  <li key={type}>
                    <div className="flex items-center justify-between font-sans text-xs text-encre/80">
                      <span>{t(`types.${type}`)}</span>
                      <span className="font-mono">{formatEuros(montant, locale)}</span>
                    </div>
                    <div className="mt-1">
                      <BarreProgression fraction={montant / total} couleur={COULEURS_PAR_TYPE[type]} />
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {actifs.length === 0 ? (
        <EmptyState icon={LineChart} titre={t("emptyDefault")} description={t("emptyConseil")} />
      ) : (
        <ul className="mt-8 divide-y divide-encre/10">
          {actifs.map((actif) => {
            const points = historiqueParActif.get(actif.id) ?? [];
            return (
              <li key={actif.id} className="flex items-center justify-between gap-3 py-4">
                <div>
                  <Link
                    href={`/patrimoine/${actif.id}`}
                    className="font-titre text-base text-encre hover:underline"
                  >
                    {actif.nom}
                  </Link>
                  <div className="mt-1 font-sans text-xs text-encre/70">{t(`types.${actif.type}`)}</div>
                </div>
                <div className="flex items-center gap-3">
                  {points.length >= 2 && <MiniLigne valeurs={points} couleur={COULEURS_PAR_TYPE[actif.type]} />}
                  {actif.valeurActuelle !== null && (
                    <span className="font-mono text-sm text-encre">
                      {formatEuros(Number(actif.valeurActuelle), locale)}
                    </span>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
