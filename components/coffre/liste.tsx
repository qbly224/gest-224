import Link from "next/link";
import { FileArchive, FileText, Image as ImageIcon } from "lucide-react";
import { getTranslations, getLocale } from "next-intl/server";
import { depot, type exigerCoffre } from "@/lib/coffre/acces";
import { API, CATEGORIES, CHEMIN } from "@/lib/coffre/commun";
import { extrait } from "@/lib/coffre/texte";
import { formatTaille } from "@/lib/coffre/fichiers";
import { supprimerDocument } from "@/lib/actions/coffre";
import { BoutonSupprimer } from "@/components/forms/bouton-supprimer";
import { EmptyState } from "@/components/ui/empty-state";
import { StatutExpiration } from "@/components/coffre/statut-expiration";
import { ACCENT_PAR_UNIVERS } from "@/lib/univers-accent";
import { formatDate } from "@/lib/format";
import type { Locale } from "@/i18n/config";

export async function ListeDocuments({
  acces,
  recherche,
  categorie,
}: {
  acces: Awaited<ReturnType<typeof exigerCoffre>>;
  recherche?: string;
  categorie?: string;
}) {
  const { coffre, tenant, tenantId } = acces;
  const t = await getTranslations(coffre === "personnel" ? "app.mesDocuments" : "app.documents");
  const tc = await getTranslations("app.coffre");
  const locale = (await getLocale()) as Locale;
  const accent = ACCENT_PAR_UNIVERS[tenant.typeCompte];
  const categories = CATEGORIES[tenant.typeCompte];
  const choisie = categorie && categories.includes(categorie) ? categorie : undefined;
  const q = recherche?.trim().slice(0, 100) || undefined;
  const contient = { contains: q, mode: "insensitive" as const };

  const documents = await depot(coffre).findMany({
    where: {
      tenantId,
      ...(choisie ? { categorie: choisie as "autre" } : {}),
      ...(q ? { OR: [{ titre: contient }, { nomFichier: contient }, { texte: contient }] } : {}),
    },
    orderBy: { createdAt: "desc" },
    // Jamais le contenu des fichiers dans une liste.
    select: {
      id: true, titre: true, categorie: true, typeMime: true, tailleOctets: true,
      deposeAt: true, dateExpiration: true, version: true, texte: Boolean(q),
    },
  });
  const chemin = CHEMIN[coffre];
  const entreprise = tenant.typeCompte === "entreprise";

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-titre text-2xl text-encre">{entreprise ? tc("titreEntreprise") : t("titre")}</h1>
        <Link
          href={`${chemin}/nouveau`}
          className="rounded-sm bg-encre px-4 py-2 font-sans text-sm font-medium text-ivoire hover:bg-encre-light"
        >
          {t("nouveauBouton")}
        </Link>
      </div>

      <form className="mt-4 flex flex-wrap items-center gap-2" method="get">
        <input
          type="search"
          name="q"
          defaultValue={q}
          aria-label={tc("rechercher")}
          placeholder={tc("rechercher")}
          className="w-full rounded-sm border border-encre/30 bg-ivoire px-3 py-2 font-sans text-sm text-encre focus:border-encre focus:outline-none sm:w-72"
        />
        <select
          name="categorie"
          aria-label={tc("categorie")}
          defaultValue={choisie ?? ""}
          className="rounded-sm border border-encre/30 bg-ivoire px-3 py-2 font-sans text-sm text-encre focus:border-encre focus:outline-none"
        >
          <option value="">{t("tousCategories")}</option>
          {categories.map((c) => (
            <option key={c} value={c}>
              {t(`categories.${c}`)}
            </option>
          ))}
        </select>
        <button type="submit" className="rounded-sm border border-encre/30 px-4 py-2 font-sans text-sm text-encre hover:bg-encre/5">
          {t("filtrer")}
        </button>
        {(choisie || q) && (
          <Link href={chemin} className="font-sans text-xs text-encre/75 underline">
            {t("reinitialiser")}
          </Link>
        )}
      </form>
      <p className="mt-2 font-sans text-xs text-encre/70">{tc("rechercheAide")}</p>

      {documents.length === 0 ? (
        q || choisie ? (
          <p className="mt-6 font-sans text-sm text-encre/75">{tc("aucunResultat")}</p>
        ) : (
          <EmptyState
            icon={FileArchive}
            titre={t("emptyDefault")}
            description={entreprise ? tc("emptyEntreprise") : t("emptyConseil")}
            accentClassName={`${accent.badgeBg} ${accent.badgeText}`}
          />
        )
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {documents.map((doc) => {
            const Icone = doc.typeMime.startsWith("image/") ? ImageIcon : FileText;
            const passage = q ? extrait((doc as { texte?: string | null }).texte ?? null, q) : null;
            return (
              <div key={doc.id} className="flex items-start gap-3 rounded-sm border border-encre/15 bg-surface p-4 shadow-sm">
                <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-sm ${accent.badgeBg} ${accent.badgeText}`}>
                  <Icone size={20} strokeWidth={1.75} />
                </div>
                <div className="min-w-0 flex-1">
                  <Link href={`${chemin}/${doc.id}`} className="break-words font-sans text-sm text-encre hover:underline">
                    {doc.titre}
                  </Link>
                  <p className="mt-0.5 font-mono text-xs text-encre/75">
                    {t(`categories.${doc.categorie}`)} · {formatTaille(doc.tailleOctets)}
                    {doc.version > 1 && ` · v${doc.version}`}
                  </p>
                  <p className="font-mono text-[11px] text-encre/70">{formatDate(doc.deposeAt, locale)}</p>
                  <StatutExpiration date={doc.dateExpiration} />
                  {passage && <p className="mt-1 break-words font-sans text-xs italic text-encre/75">{passage}</p>}
                  <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
                    <a
                      href={`${API[coffre]}/${doc.id}`}
                      target="_blank"
                      rel="noreferrer"
                      className="font-sans text-xs text-encre/75 hover:text-encre hover:underline"
                    >
                      {tc("ouvrir")}
                    </a>
                    <a href={`${API[coffre]}/${doc.id}?telecharger=1`} className="font-sans text-xs text-encre/75 hover:text-encre hover:underline">
                      {t("telecharger")}
                    </a>
                    <form action={supprimerDocument.bind(null, doc.id)} className="flex items-center">
                      <BoutonSupprimer confirmMessage={t("confirmSuppression")} />
                    </form>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
