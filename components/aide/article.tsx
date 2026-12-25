import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
import type { TypeCompte } from "@prisma/client";
import type { Article } from "@/lib/aide/articles";
import type { Locale } from "@/i18n/config";

export async function ArticleAide({
  article,
  typeCompte,
  ouvert = false,
}: {
  article: Article;
  typeCompte: TypeCompte;
  ouvert?: boolean;
}) {
  const locale = (await getLocale()) as Locale;
  const t = await getTranslations();
  const texte = article[locale];

  // [[clé]] : libellé réel de l'écran.
  const enrichir = (ligne: string) =>
    ligne.split(/\[\[(.+?)\]\]/).map((morceau, i) =>
      i % 2 === 0 ? morceau : <strong key={i} className="font-medium text-encre">{t(morceau as never)}</strong>
    );
  const lien = article.lien === "/documents" && typeCompte === "particulier" ? "/mes-documents" : article.lien;

  return (
    <details id={article.id} open={ouvert} className="group border-b border-encre/15">
      <summary className="cursor-pointer py-3 font-sans text-sm font-medium text-encre hover:underline">
        {texte.titre}
      </summary>
      <div className="pb-5 pl-4 font-sans text-sm text-encre/80">
        <ol className="max-w-2xl list-decimal space-y-2 pl-4">
          {texte.etapes.map((etape) => (
            <li key={etape}>{enrichir(etape)}</li>
          ))}
        </ol>
        {texte.note && <p className="mt-3 max-w-2xl border-l-2 border-encre/30 pl-3">{enrichir(texte.note)}</p>}
        <Link href={lien} className="mt-3 inline-block text-encre underline">{t("app.aide.ouvrirEcran")}</Link>
      </div>
    </details>
  );
}
