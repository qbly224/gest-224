import Link from "next/link";
import { getTranslations, getLocale } from "next-intl/server";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { supprimerDocumentPersonnel } from "@/lib/actions/documents-personnels";
import { BoutonSupprimer } from "@/components/forms/bouton-supprimer";
import { formatDate } from "@/lib/format";
import type { Locale } from "@/i18n/config";
import type { CategorieDocumentPersonnel } from "@prisma/client";

const CATEGORIES: CategorieDocumentPersonnel[] = [
  "identite",
  "sante",
  "finance",
  "logement",
  "vehicule",
  "autre",
];

function formatTaille(octets: number): string {
  if (octets < 1024) return `${octets} o`;
  if (octets < 1024 * 1024) return `${Math.round(octets / 1024)} Ko`;
  return `${(octets / (1024 * 1024)).toFixed(1)} Mo`;
}

export default async function MesDocumentsPage({
  searchParams,
}: {
  searchParams: Promise<{ categorie?: string }>;
}) {
  const { categorie } = await searchParams;
  const session = await requireSession();
  const t = await getTranslations("app.mesDocuments");
  const locale = (await getLocale()) as Locale;

  const categorieValide = CATEGORIES.includes(categorie as CategorieDocumentPersonnel)
    ? (categorie as CategorieDocumentPersonnel)
    : undefined;

  const documents = await prisma.documentPersonnel.findMany({
    where: { tenantId: session.tenantId, ...(categorieValide ? { categorie: categorieValide } : {}) },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-titre text-2xl text-encre">{t("titre")}</h1>
        <Link
          href="/mes-documents/nouveau"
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
        <p className="mt-8 font-sans text-sm text-encre/75">{t("emptyDefault")}</p>
      ) : (
        <ul className="mt-6 divide-y divide-encre/10">
          {documents.map((doc) => (
            <li key={doc.id} className="flex items-center justify-between gap-3 py-3">
              <div className="min-w-0 flex-1">
                <a
                  href={`/api/documents-personnels/${doc.id}`}
                  target="_blank"
                  rel="noreferrer"
                  className="truncate font-sans text-sm text-encre hover:underline"
                >
                  {doc.titre}
                </a>
                <p className="mt-0.5 font-mono text-xs text-encre/60">
                  {t(`categories.${doc.categorie}`)} · {formatTaille(doc.tailleOctets)} ·{" "}
                  {formatDate(doc.createdAt, locale)}
                </p>
              </div>
              <a
                href={`/api/documents-personnels/${doc.id}?telecharger=1`}
                className="shrink-0 font-sans text-xs text-encre/75 hover:text-encre hover:underline"
              >
                {t("telecharger")}
              </a>
              <form action={supprimerDocumentPersonnel.bind(null, doc.id)}>
                <BoutonSupprimer confirmMessage={t("confirmSuppression")} />
              </form>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
