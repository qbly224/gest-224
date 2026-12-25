import Link from "next/link";
import { notFound } from "next/navigation";
import { getTranslations, getLocale } from "next-intl/server";
import { prisma } from "@/lib/prisma";
import { depot, cle, type exigerCoffre } from "@/lib/coffre/acces";
import { API, CATEGORIES, CHEMIN, VERSIONS_CONSERVEES } from "@/lib/coffre/commun";
import { formatTaille } from "@/lib/coffre/fichiers";
import { supprimerDocument, lierDocument, delierDocument, revoquerPartage } from "@/lib/actions/coffre";
import { BoutonSupprimer } from "@/components/forms/bouton-supprimer";
import { ModifierForm, VersionForm, PartageForm } from "@/components/coffre/formulaires";
import { StatutExpiration } from "@/components/coffre/statut-expiration";
import { formatDate } from "@/lib/format";
import { selectClass } from "@/lib/ui";
import type { Locale } from "@/i18n/config";

const sectionClass = "mt-8 border-t border-encre/15 pt-6";
const boutonDiscret = "rounded-sm border border-encre/30 px-3 py-1.5 font-sans text-sm text-encre hover:bg-encre/5";

export async function FicheDocument({
  acces,
  documentId,
}: {
  acces: Awaited<ReturnType<typeof exigerCoffre>>;
  documentId: string;
}) {
  const { coffre, tenant, tenantId } = acces;
  const t = await getTranslations("app.coffre");
  const tcat = await getTranslations(coffre === "personnel" ? "app.mesDocuments" : "app.documents");
  const locale = (await getLocale()) as Locale;

  const doc = await depot(coffre).findFirst({
    where: { id: documentId, tenantId },
    select: {
      id: true, titre: true, categorie: true, nomFichier: true, tailleOctets: true,
      deposeAt: true, dateExpiration: true, version: true,
    },
  });
  if (!doc) notFound();

  const colonneA = coffre === "personnel" ? "personnelAId" : "associatifAId";
  const colonneB = coffre === "personnel" ? "personnelBId" : "associatifBId";
  const [versions, liens, autres, partages] = await Promise.all([
    prisma.versionDocument.findMany({
      where: { tenantId, ...cle(coffre, doc.id) },
      orderBy: { numero: "desc" },
      select: { numero: true, nomFichier: true, tailleOctets: true, deposeAt: true },
    }),
    prisma.lienDocument.findMany({
      where: { tenantId, OR: [{ [colonneA]: doc.id }, { [colonneB]: doc.id }] },
      orderBy: { createdAt: "asc" },
    }),
    depot(coffre).findMany({
      where: { tenantId, id: { not: doc.id } },
      select: { id: true, titre: true },
      orderBy: { titre: "asc" },
    }),
    prisma.partageDocument.findMany({
      where: { tenantId, ...cle(coffre, doc.id), revoqueAt: null, expireAt: { gt: new Date() } },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  const lies = liens.flatMap((lien) => {
    const autreId = lien[colonneA] === doc.id ? lien[colonneB] : lien[colonneA];
    const autre = autres.find((a) => a.id === autreId);
    return autre ? [{ lienId: lien.id, ...autre }] : [];
  });
  const liables = autres.filter((a) => !lies.some((l) => l.id === a.id));
  const chemin = CHEMIN[coffre];
  const expiration = doc.dateExpiration?.toISOString().slice(0, 10) ?? "";

  return (
    <div className="max-w-xl">
      <Link href={chemin} className="font-sans text-xs text-encre/75 underline">
        {t("retour")}
      </Link>
      <h1 className="mt-2 break-words font-titre text-2xl text-encre">{doc.titre}</h1>
      <p className="mt-1 break-all font-mono text-xs text-encre/75">
        {tcat(`categories.${doc.categorie}`)} · {doc.nomFichier} · {formatTaille(doc.tailleOctets)} ·{" "}
        {t("versionDu", { numero: doc.version, date: formatDate(doc.deposeAt, locale) })}
      </p>
      <div className="mt-2">
        <StatutExpiration date={doc.dateExpiration} />
      </div>
      <div className="mt-3 flex flex-wrap gap-3">
        <a href={`${API[coffre]}/${doc.id}`} target="_blank" rel="noreferrer" className={boutonDiscret}>
          {t("ouvrir")}
        </a>
        <a href={`${API[coffre]}/${doc.id}?telecharger=1`} className={boutonDiscret}>
          {tcat("telecharger")}
        </a>
      </div>

      <section className={sectionClass}>
        <h2 className="mb-4 font-titre text-lg text-encre">{t("informations")}</h2>
        <ModifierForm
          key={`${doc.version}-${expiration}`}
          documentId={doc.id}
          coffre={coffre}
          categories={CATEGORIES[tenant.typeCompte]}
          valeurs={{ titre: doc.titre, categorie: doc.categorie, dateExpiration: expiration }}
        />
      </section>

      <section className={sectionClass}>
        <h2 className="font-titre text-lg text-encre">{t("versions")}</h2>
        <p className="mb-4 mt-1 font-sans text-xs text-encre/70">{t("versionsAide", { nombre: VERSIONS_CONSERVEES })}</p>
        {versions.length > 0 && (
          <ul className="mb-4 divide-y divide-encre/10 border-y border-encre/10">
            {versions.map((v) => (
              <li key={v.numero} className="flex items-center justify-between gap-3 py-2 font-sans text-sm text-encre">
                <span className="min-w-0 break-all">
                  {t("versionDu", { numero: v.numero, date: formatDate(v.deposeAt, locale) })}
                  <span className="block text-xs text-encre/70">
                    {v.nomFichier} · {formatTaille(v.tailleOctets)}
                  </span>
                </span>
                <a href={`${API[coffre]}/${doc.id}?version=${v.numero}&telecharger=1`} className="shrink-0 text-xs underline">
                  {tcat("telecharger")}
                </a>
              </li>
            ))}
          </ul>
        )}
        <VersionForm key={doc.version} documentId={doc.id} dateExpiration={expiration} />
      </section>

      <section className={sectionClass}>
        <h2 className="mb-3 font-titre text-lg text-encre">{t("lies")}</h2>
        {lies.length === 0 && <p className="font-sans text-sm text-encre/70">{t("aucunLie")}</p>}
        <ul>
          {lies.map((l) => (
            <li key={l.lienId} className="flex items-center justify-between gap-3 py-1">
              <Link href={`${chemin}/${l.id}`} className="min-w-0 break-words font-sans text-sm text-encre underline">
                {l.titre}
              </Link>
              <form action={delierDocument.bind(null, doc.id, l.lienId)}>
                <button type="submit" className="font-sans text-xs text-encre/75 hover:underline">
                  {t("retirer")}
                </button>
              </form>
            </li>
          ))}
        </ul>
        {liables.length > 0 && (
          <form action={lierDocument.bind(null, doc.id)} className="mt-3 flex flex-wrap items-center gap-3">
            <select name="autreId" aria-label={t("choisirDocument")} required defaultValue="" className={`${selectClass} max-w-xs`}>
              <option value="" disabled>
                {t("choisirDocument")}
              </option>
              {liables.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.titre}
                </option>
              ))}
            </select>
            <button type="submit" className={boutonDiscret}>
              {t("lier")}
            </button>
          </form>
        )}
      </section>

      <section className={sectionClass}>
        <h2 className="font-titre text-lg text-encre">{t("partage")}</h2>
        <p className="mb-4 mt-1 font-sans text-xs text-encre/70">{t("partageAide")}</p>
        <PartageForm documentId={doc.id} />
        {partages.length > 0 && (
          <ul className="mt-4 divide-y divide-encre/10 border-y border-encre/10">
            {partages.map((p) => (
              <li key={p.id} className="flex items-center justify-between gap-3 py-2 font-sans text-sm text-encre">
                <span>
                  {t("lienActif", { date: formatDate(p.expireAt, locale) })}
                  <span className="block text-xs text-encre/70">{t("ouvertures", { nombre: p.consultations })}</span>
                </span>
                <form action={revoquerPartage.bind(null, doc.id, p.id)}>
                  <button type="submit" className={boutonDiscret}>
                    {t("desactiver")}
                  </button>
                </form>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className={sectionClass}>
        <form action={supprimerDocument.bind(null, doc.id)}>
          <BoutonSupprimer confirmMessage={tcat("confirmSuppression")} />
        </form>
      </section>
    </div>
  );
}
