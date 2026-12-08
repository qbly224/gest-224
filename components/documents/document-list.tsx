import Link from "next/link";
import { FileText, type LucideIcon } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { lienTri, flecheTri } from "@/lib/documents/tri";
import { formatDate, formatEuros } from "@/lib/format";
import { obtenirLocale } from "@/i18n/request";
import { EmptyState } from "@/components/ui/empty-state";
import type { StatutDocument } from "@prisma/client";

// Badge de statut façon Stripe Invoicing/QuickBooks : une couleur par
// famille d'état plutôt qu'un texte neutre pour chaque des 10 valeurs.
const STYLE_PAR_STATUT: Record<StatutDocument, string> = {
  brouillon: "bg-encre/10 text-encre/60",
  envoye: "bg-accentPersonnel-soft text-accentPersonnel",
  accepte: "bg-accentEntreprise-soft text-accentEntreprise",
  refuse: "bg-red-50 text-red-700",
  converti: "bg-accentEntreprise-soft text-accentEntreprise",
  livre: "bg-accentEntreprise-soft text-accentEntreprise",
  payee_partiellement: "bg-accentAssociation-soft text-accentAssociation",
  payee: "bg-accentEntreprise-soft text-accentEntreprise",
  en_retard: "bg-red-50 text-red-700",
  annule: "bg-encre/10 text-encre/60",
};

export type DocumentListRow = {
  id: string;
  numero: string;
  statut: StatutDocument;
  dateEmission: Date;
  clientLabel: string;
  montantTtc: string;
};

export async function DocumentList({
  rows,
  basePath,
  emptyLabel,
  emptyIcon = FileText,
  emptyConseil,
  showMontant = true,
  montantLabel,
  q,
  statut,
  depuis,
  jusqua,
  tri,
  ordre,
}: {
  rows: DocumentListRow[];
  basePath: string;
  emptyLabel: string;
  emptyIcon?: LucideIcon;
  emptyConseil?: string;
  showMontant?: boolean;
  montantLabel?: string;
  q?: string;
  statut?: string;
  depuis?: string;
  jusqua?: string;
  tri?: string;
  ordre?: string;
}) {
  const locale = await obtenirLocale();
  const t = await getTranslations("app.documentList");
  const tStatuts = await getTranslations("app.statuts");
  const libelleMontant = montantLabel ?? t("totalTtc");

  if (rows.length === 0) {
    return (
      <EmptyState
        icon={emptyIcon}
        titre={emptyLabel}
        description={emptyConseil}
        accentClassName="bg-accentEntreprise-soft text-accentEntreprise"
      />
    );
  }

  const params = { q, statut, depuis, jusqua };
  const enTeteClass = "py-2 font-medium hover:text-encre cursor-pointer select-none";
  const enTeteClassDroite = "py-2 text-right font-medium hover:text-encre cursor-pointer select-none";
  const totalGeneral = rows.reduce((somme, r) => somme + Number(r.montantTtc), 0);

  return (
    <div className="mt-6">
      {showMontant && (
        <p className="mb-2 font-sans text-sm text-encre/60">
          {t("resumeListe", { count: rows.length, total: formatEuros(totalGeneral, locale) })}
        </p>
      )}
      <div className="overflow-x-auto">
    <table className="w-full min-w-[560px] border-collapse font-sans text-sm">
      <thead>
        <tr className="border-b border-encre/20 text-left text-encre/75">
          <th className={enTeteClass}>
            <Link href={lienTri(params, "numero", tri, ordre)}>
              {t("numero")}{flecheTri("numero", tri, ordre)}
            </Link>
          </th>
          <th className={enTeteClass}>
            <Link href={lienTri(params, "client", tri, ordre)}>
              {t("client")}{flecheTri("client", tri, ordre)}
            </Link>
          </th>
          <th className={enTeteClass}>
            <Link href={lienTri(params, "date", tri, ordre)}>
              {t("emisLe")}{flecheTri("date", tri, ordre)}
            </Link>
          </th>
          <th className="py-2 font-medium">{t("statut")}</th>
          {showMontant && (
            <th className={enTeteClassDroite}>
              <Link href={lienTri(params, "montant", tri, ordre)}>
                {libelleMontant}
                {flecheTri("montant", tri, ordre)}
              </Link>
            </th>
          )}
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.id} className="border-b border-encre/10">
            <td className="py-3">
              <Link href={`${basePath}/${row.id}`} className="font-mono text-encre hover:underline">
                {row.numero}
              </Link>
            </td>
            <td className="py-3 text-encre/80">{row.clientLabel}</td>
            <td className="py-3 text-encre/70">{formatDate(row.dateEmission, locale)}</td>
            <td className="py-3">
              <span
                className={`rounded-full px-2 py-0.5 font-sans text-[11px] ${STYLE_PAR_STATUT[row.statut]}`}
              >
                {tStatuts(row.statut)}
              </span>
            </td>
            {showMontant && (
              <td className="py-3 text-right font-mono text-encre">
                {formatEuros(Number(row.montantTtc), locale)}
              </td>
            )}
          </tr>
        ))}
      </tbody>
    </table>
      </div>
    </div>
  );
}
