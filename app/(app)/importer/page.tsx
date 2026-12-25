import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { COLONNES } from "@/lib/import-csv";
import { IMPORTS_PAR_COMPTE, peutImporter } from "@/lib/import-acces";
import { genererCsv } from "@/lib/csv";
import { ImportForm } from "@/components/import/import-form";

export default async function ImporterPage({ searchParams }: { searchParams: Promise<{ type?: string }> }) {
  const session = await requireSession();
  const { type: demande } = await searchParams;
  const { typeCompte } = await prisma.tenant.findUniqueOrThrow({
    where: { id: session.tenantId },
    select: { typeCompte: true },
  });
  const disponibles = IMPORTS_PAR_COMPTE[typeCompte].filter((t) => peutImporter(t, typeCompte, session.role));
  if (disponibles.length === 0) {
    redirect("/tableau-de-bord");
  }
  const type = disponibles.find((t) => t === demande) ?? disponibles[0];
  const t = await getTranslations("app.import");
  const modele = genererCsv(
    COLONNES[type].map(([, entete]) => entete),
    []
  );

  return (
    <div className="max-w-2xl">
      <h1 className="font-titre text-2xl text-encre">{t(`titres.${type}`)}</h1>
      <p className="mt-1 font-sans text-sm text-encre/70">{t("intro")}</p>
      <p className="mt-2 font-sans text-sm text-encre/70">{t(`aide.${type}`)}</p>
      <p className="mt-2 font-sans text-sm">
        <a
          href={`data:text/csv;charset=utf-8,${encodeURIComponent(modele)}`}
          download={`modele-${type}.csv`}
          className="text-encre underline"
        >
          {t("modele")}
        </a>
        {disponibles
          .filter((autre) => autre !== type)
          .map((autre) => (
            <a key={autre} href={`/importer?type=${autre}`} className="ml-4 text-encre underline">
              {t(`titres.${autre}`)}
            </a>
          ))}
      </p>
      <ImportForm key={type} type={type} />
    </div>
  );
}
