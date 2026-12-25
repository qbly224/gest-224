import type { Metadata } from "next";
import { getTranslations, getLocale } from "next-intl/server";
import { trouverPartage } from "@/lib/coffre/partage";
import { formatTaille } from "@/lib/coffre/fichiers";
import { formatDate } from "@/lib/format";
import type { Locale } from "@/i18n/config";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Document partagé",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export default async function PartagePage({ params }: { params: Promise<{ jeton: string }> }) {
  const { jeton } = await params;
  const t = await getTranslations("app.coffre.public");
  const locale = (await getLocale()) as Locale;
  const trouve = await trouverPartage(jeton);

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-6 py-12">
      <p className="font-titre text-lg text-encre">UniGest</p>
      {!trouve ? (
        <>
          <h1 className="mt-6 font-titre text-2xl text-encre">{t("invalideTitre")}</h1>
          <p className="mt-2 font-sans text-sm text-encre/75">{t("invalide")}</p>
        </>
      ) : (
        <>
          <h1 className="mt-6 break-words font-titre text-2xl text-encre">{trouve.document.titre}</h1>
          <p className="mt-2 font-sans text-sm text-encre/75">
            {t("partagePar", { nom: trouve.partage.tenant.raisonSociale })}
          </p>
          <p className="mt-1 break-all font-mono text-xs text-encre/70">
            {trouve.document.nomFichier} · {formatTaille(trouve.document.tailleOctets)}
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <a
              href={`/partage/${jeton}/fichier`}
              className="rounded-sm bg-encre px-4 py-2 font-sans text-sm font-medium text-ivoire hover:bg-encre-light"
            >
              {t("ouvrir")}
            </a>
            <a
              href={`/partage/${jeton}/fichier?telecharger=1`}
              className="rounded-sm border border-encre/30 px-4 py-2 font-sans text-sm text-encre hover:bg-encre/5"
            >
              {t("telecharger")}
            </a>
          </div>
          <p className="mt-6 font-sans text-xs text-encre/70">
            {t("valableJusqua", { date: formatDate(trouve.partage.expireAt, locale, { dateStyle: "long" }) })}
          </p>
        </>
      )}
    </main>
  );
}
