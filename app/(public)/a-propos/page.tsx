import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("public.aPropos");
  return {
    title: t("titre"),
    description: t("p1"),
  };
}

export default async function AProposPage() {
  const t = await getTranslations("public.aPropos");

  return (
    <main className="mx-auto max-w-3xl px-6 py-16">
      <h1 className="font-titre text-3xl text-encre">{t("titre")}</h1>

      <div className="mt-8 space-y-6 font-sans text-sm leading-relaxed text-encre/80">
        <p>{t("p1")}</p>

        <h2 id="personnel" className="pt-2 font-titre text-xl text-encre scroll-mt-20">
          {t("sousTitrePersonnel")}
        </h2>
        <p>{t("pPersonnel1")}</p>
        <p>{t("pPersonnel2")}</p>

        <h2 id="entreprise" className="pt-2 font-titre text-xl text-encre scroll-mt-20">
          {t("sousTitreEntreprise")}
        </h2>
        <p>{t("p2")}</p>
        <p>{t("p3")}</p>

        <h2 id="association" className="pt-2 font-titre text-xl text-encre scroll-mt-20">
          {t("sousTitreAssociation")}
        </h2>
        <p>{t("p4")}</p>
        <p>{t("p5")}</p>

        <h2 className="pt-2 font-titre text-xl text-encre">{t("sousTitreRoadmap")}</h2>
        <p>{t("p6")}</p>
      </div>
    </main>
  );
}
