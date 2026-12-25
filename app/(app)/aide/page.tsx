import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { THEMES } from "@/lib/aide/articles";
import { articlesDeLEcran, articlesPour, chercherArticles } from "@/lib/aide/recherche";
import { ArticleAide } from "@/components/aide/article";
import { inputClass } from "@/lib/ui";
import type { Locale } from "@/i18n/config";

export default async function AidePage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; ecran?: string }>;
}) {
  const session = await requireSession({ comptable: true });
  const [{ q, ecran }, t, locale, { typeCompte }] = await Promise.all([
    searchParams,
    getTranslations("app.aide"),
    getLocale() as Promise<Locale>,
    prisma.tenant.findUniqueOrThrow({ where: { id: session.tenantId }, select: { typeCompte: true } }),
  ]);

  const articles = articlesPour(typeCompte, session.role);
  const terme = typeof q === "string" ? q.trim().slice(0, 200) : "";
  const resultats = terme ? chercherArticles(articles, terme, locale) : [];
  const surLEcran = !terme && typeof ecran === "string" ? articlesDeLEcran(articles, ecran) : [];

  return (
    <div className="space-y-10">
      <div>
        <h1 className="font-titre text-2xl text-encre">{t("titre")}</h1>
        <form method="get" className="mt-4 flex max-w-xl flex-wrap gap-3">
          <input
            type="search"
            name="q"
            defaultValue={terme}
            placeholder={t("placeholder")}
            aria-label={t("placeholder")}
            className={`${inputClass} min-w-0 flex-1`}
          />
          <button type="submit" className="rounded-sm border border-encre/30 px-4 py-2 font-sans text-sm text-encre hover:bg-encre/5">
            {t("rechercher")}
          </button>
        </form>
      </div>

      {terme ? (
        <section>
          <h2 className="font-titre text-lg text-encre">{t("resultats", { count: resultats.length })}</h2>
          {resultats.length === 0 && <p className="mt-2 font-sans text-sm text-encre/75">{t("aucunResultat")}</p>}
          <div className="mt-3">
            {resultats.map((a, i) => (
              <ArticleAide key={a.id} article={a} typeCompte={typeCompte} ouvert={i === 0} />
            ))}
          </div>
          <Link href="/aide" className="mt-4 inline-block font-sans text-sm text-encre underline">{t("toutVoir")}</Link>
        </section>
      ) : (
        <>
          {surLEcran.length > 0 && (
            <section>
              <h2 className="font-titre text-lg text-encre">{t("surLEcran")}</h2>
              <div className="mt-3">
                {surLEcran.map((a, i) => (
                  <ArticleAide key={a.id} article={a} typeCompte={typeCompte} ouvert={i === 0} />
                ))}
              </div>
            </section>
          )}
          {THEMES.map((theme) => {
            const duTheme = articles.filter((a) => a.theme === theme && !surLEcran.includes(a));
            return duTheme.length === 0 ? null : (
              <section key={theme}>
                <h2 className="font-titre text-lg text-encre">{t(`themes.${theme}`)}</h2>
                <div className="mt-3">
                  {duTheme.map((a) => (
                    <ArticleAide key={a.id} article={a} typeCompte={typeCompte} />
                  ))}
                </div>
              </section>
            );
          })}
        </>
      )}

      <section className="rounded-sm border border-encre/15 bg-surface p-6 shadow-sm">
        <h2 className="font-titre text-lg text-encre">{t("contactTitre")}</h2>
        <p className="mt-1 font-sans text-sm text-encre/70">{t("contactTexte")}</p>
        <Link
          href="/assistance"
          className="mt-4 inline-block rounded-sm bg-encre px-4 py-2 font-sans text-sm font-medium text-ivoire hover:bg-encre-light"
        >
          {t("contactBouton")}
        </Link>
      </section>
    </div>
  );
}
