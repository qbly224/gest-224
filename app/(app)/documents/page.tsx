import Link from "next/link";
import { redirect } from "next/navigation";
import { FileText, Image as ImageIcon, File as FileIcon } from "lucide-react";
import { getTranslations, getLocale } from "next-intl/server";
import { requireSession } from "@/lib/auth";
import { exigerAcces } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";
import { supprimerDocumentAssociatif } from "@/lib/actions/documents-associatifs";
import { BoutonSupprimer } from "@/components/forms/bouton-supprimer";
import { EmptyState } from "@/components/ui/empty-state";
import { formatDate } from "@/lib/format";
import { withToast } from "@/lib/toast";
import type { Locale } from "@/i18n/config";
import type { CategorieDocumentAssociatif } from "@prisma/client";

function IconeFichier({ typeMime }: { typeMime: string }) {
  if (typeMime.startsWith("image/")) return <ImageIcon size={20} strokeWidth={1.75} />;
  if (typeMime === "application/pdf") return <FileText size={20} strokeWidth={1.75} />;
  return <FileIcon size={20} strokeWidth={1.75} />;
}

const CATEGORIES: CategorieDocumentAssociatif[] = [
  "statuts",
  "reglement_interieur",
  "proces_verbal",
  "rapport_activite",
  "administratif",
  "autre",
];

function formatTaille(octets: number): string {
  if (octets < 1024) return `${octets} o`;
  if (octets < 1024 * 1024) return `${Math.round(octets / 1024)} Ko`;
  return `${(octets / (1024 * 1024)).toFixed(1)} Mo`;
}

export default async function DocumentsPage({
  searchParams,
}: {
  searchParams: Promise<{ categorie?: string }>;
}) {
  const { categorie } = await searchParams;
  const session = await requireSession();
  exigerAcces(session.role, "documents");
  const t = await getTranslations("app.documents");
  const locale = (await getLocale()) as Locale;

  const tenant = await prisma.tenant.findUniqueOrThrow({
    where: { id: session.tenantId },
    select: { typeCompte: true },
  });
  if (tenant.typeCompte !== "association") {
    redirect(withToast("/tableau-de-bord", "Cette fonctionnalité est réservée aux associations."));
  }

  const categorieValide = CATEGORIES.includes(categorie as CategorieDocumentAssociatif)
    ? (categorie as CategorieDocumentAssociatif)
    : undefined;

  const documents = await prisma.documentAssociatif.findMany({
    where: { tenantId: session.tenantId, ...(categorieValide ? { categorie: categorieValide } : {}) },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-titre text-2xl text-encre">{t("titre")}</h1>
        <Link
          href="/documents/nouveau"
          className="rounded-sm bg-encre px-4 py-2 font-sans text-sm font-medium text-ivoire hover:bg-encre-light"
        >
          {t("nouveauBouton")}
        </Link>
      </div>

      <form className="mt-4 flex flex-wrap items-center gap-2" method="get">
        <select
          name="categorie"
          aria-label={t("categorie")}
          defaultValue={categorieValide ?? ""}
          className="rounded-sm border border-encre/30 bg-ivoire px-3 py-2 font-sans text-sm text-encre focus:border-encre focus:outline-none"
        >
          <option value="">{t("tousCategories")}</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {t(`categories.${c}`)}
            </option>
          ))}
        </select>
        <button
          type="submit"
          className="rounded-sm border border-encre/30 px-4 py-2 font-sans text-sm text-encre hover:bg-encre/5"
        >
          {t("filtrer")}
        </button>
        {categorieValide && (
          <a href="?" className="font-sans text-xs text-encre/75 underline">
            {t("reinitialiser")}
          </a>
        )}
      </form>

      {documents.length === 0 ? (
        <EmptyState
          icon={FileText}
          titre={t("emptyDefault")}
          description={t("emptyConseil")}
          accentClassName="bg-accentAssociation-soft text-accentAssociation"
        />
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {documents.map((doc) => (
            <div
              key={doc.id}
              className="flex items-start gap-3 rounded-sm border border-encre/15 bg-surface p-4 shadow-sm"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-sm bg-accentAssociation-soft text-accentAssociation">
                <IconeFichier typeMime={doc.typeMime} />
              </div>
              <div className="min-w-0 flex-1">
                <a
                  href={`/api/documents-association/${doc.id}`}
                  target="_blank"
                  rel="noreferrer"
                  className="truncate font-sans text-sm text-encre hover:underline"
                >
                  {doc.titre}
                </a>
                <p className="mt-0.5 font-mono text-xs text-encre/60">
                  {t(`categories.${doc.categorie}`)} · {formatTaille(doc.tailleOctets)}
                </p>
                <p className="font-mono text-[11px] text-encre/50">{formatDate(doc.createdAt, locale)}</p>
                <div className="mt-2 flex items-center gap-3">
                  <a
                    href={`/api/documents-association/${doc.id}?telecharger=1`}
                    className="font-sans text-xs text-encre/75 hover:text-encre hover:underline"
                  >
                    {t("telecharger")}
                  </a>
                  <form action={supprimerDocumentAssociatif.bind(null, doc.id)}>
                    <BoutonSupprimer confirmMessage={t("confirmSuppression")} />
                  </form>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
