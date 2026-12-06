import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export default async function GardeRobePage() {
  const session = await requireSession();
  const t = await getTranslations("app.gardeRobe");

  const vetements = await prisma.vetementPersonnel.findMany({
    where: { tenantId: session.tenantId },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-titre text-2xl text-encre">{t("titre")}</h1>
        <Link
          href="/garde-robe/nouveau"
          className="rounded-sm bg-encre px-4 py-2 font-sans text-sm font-medium text-ivoire hover:bg-encre-light"
        >
          {t("nouveauBouton")}
        </Link>
      </div>

      {vetements.length === 0 ? (
        <p className="mt-8 font-sans text-sm text-encre/75">{t("emptyDefault")}</p>
      ) : (
        <ul className="mt-6 divide-y divide-encre/10">
          {vetements.map((vetement) => (
            <li key={vetement.id} className="py-4">
              <Link
                href={`/garde-robe/${vetement.id}`}
                className="font-titre text-base text-encre hover:underline"
              >
                {vetement.nom}
              </Link>
              <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 font-sans text-xs text-encre/70">
                <span>{t(`categories.${vetement.categorie}`)}</span>
                {vetement.taille && <span>{vetement.taille}</span>}
                {vetement.couleur && <span>{vetement.couleur}</span>}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
