import { TreeDeciduous } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { EmptyState } from "@/components/ui/empty-state";
import {
  NoeudArbre,
  type PersonneArbreLite,
  type UnionsParPersonne,
} from "@/components/arbre-genealogique/arbre-noeud";

export default async function ArbreGenealogiquePage() {
  const session = await requireSession();
  const t = await getTranslations("app.arbreGenealogique");

  const [personnes, unionsLiees] = await Promise.all([
    prisma.personneArbre.findMany({
      where: { tenantId: session.tenantId },
      select: {
        id: true,
        prenom: true,
        nom: true,
        estMoi: true,
        dateNaissance: true,
        dateDeces: true,
        photoTypeMime: true,
        pereId: true,
        mereId: true,
      },
    }),
    prisma.unionConjugale.findMany({
      where: { tenantId: session.tenantId },
      select: { personneAId: true, personneBId: true },
    }),
  ]);

  const racine = personnes.find((p) => p.estMoi) ?? null;

  const unions: UnionsParPersonne = new Map();
  for (const u of unionsLiees) {
    unions.set(u.personneAId, [...(unions.get(u.personneAId) ?? []), u.personneBId]);
    unions.set(u.personneBId, [...(unions.get(u.personneBId) ?? []), u.personneAId]);
  }

  return (
    <div>
      <h1 className="font-titre text-2xl text-encre">{t("titre")}</h1>
      <p className="mt-1 font-sans text-sm text-encre/70">{t("intro")}</p>

      {!racine ? (
        <EmptyState
          icon={TreeDeciduous}
          titre={t("emptyDefault")}
          description={t("emptyConseil")}
          actionHref="/arbre-genealogique/nouveau"
          actionLabel={t("creerMaFiche")}
        />
      ) : (
        <div className="mt-8 overflow-x-auto pb-4">
          <div className="flex min-w-fit justify-center px-4">
            <NoeudArbre
              personne={racine}
              profondeur={0}
              map={new Map<string, PersonneArbreLite>(personnes.map((p) => [p.id, p]))}
              unions={unions}
            />
          </div>
        </div>
      )}
    </div>
  );
}
