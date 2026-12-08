import Link from "next/link";
import { Shirt, Footprints, Umbrella, Watch, Box } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { EmptyState } from "@/components/ui/empty-state";
import type { CategorieVetement, VetementPersonnel } from "@prisma/client";

const ICONES_PAR_CATEGORIE: Record<CategorieVetement, typeof Shirt> = {
  haut: Shirt,
  bas: Shirt,
  chaussures: Footprints,
  exterieur: Umbrella,
  accessoire: Watch,
  autre: Box,
};

const ORDRE_CATEGORIES: CategorieVetement[] = [
  "haut",
  "bas",
  "chaussures",
  "exterieur",
  "accessoire",
  "autre",
];

export default async function GardeRobePage() {
  const session = await requireSession();
  const t = await getTranslations("app.gardeRobe");

  const vetements = await prisma.vetementPersonnel.findMany({
    where: { tenantId: session.tenantId },
    orderBy: { createdAt: "desc" },
  });

  const parCategorie = new Map<CategorieVetement, VetementPersonnel[]>();
  for (const vetement of vetements) {
    parCategorie.set(vetement.categorie, [...(parCategorie.get(vetement.categorie) ?? []), vetement]);
  }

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
        <EmptyState icon={Shirt} titre={t("emptyDefault")} description={t("emptyConseil")} />
      ) : (
        <div className="mt-8 space-y-8">
          {ORDRE_CATEGORIES.map((categorie) => {
            const items = parCategorie.get(categorie) ?? [];
            if (items.length === 0) return null;
            const Icone = ICONES_PAR_CATEGORIE[categorie];
            return (
              <div key={categorie}>
                <h2 className="font-titre text-lg text-encre">{t(`categories.${categorie}`)}</h2>
                <div className="mt-3 flex gap-3 overflow-x-auto pb-2">
                  {items.map((vetement) => (
                    <Link
                      key={vetement.id}
                      href={`/garde-robe/${vetement.id}`}
                      className="flex w-36 shrink-0 flex-col items-center rounded-sm border border-encre/15 bg-surface p-3 text-center shadow-sm hover:border-encre/30"
                    >
                      <div className="flex h-12 w-12 items-center justify-center rounded-sm bg-accentPersonnel-soft text-accentPersonnel">
                        <Icone size={22} strokeWidth={1.5} />
                      </div>
                      <p className="mt-2 truncate font-sans text-sm text-encre" title={vetement.nom}>
                        {vetement.nom}
                      </p>
                      {(vetement.taille || vetement.couleur) && (
                        <p className="truncate font-sans text-[11px] text-encre/60">
                          {[vetement.taille, vetement.couleur].filter(Boolean).join(" · ")}
                        </p>
                      )}
                    </Link>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
