import { TreeDeciduous } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { EmptyState } from "@/components/ui/empty-state";
import {
  NoeudArbre,
  CartePersonne,
  calculerIdsAffiches,
  type PersonneArbreLite,
} from "@/components/arbre-genealogique/arbre-noeud";

export default async function ArbreGenealogiquePage() {
  const session = await requireSession();
  const t = await getTranslations("app.arbreGenealogique");

  const personnes = await prisma.personneArbre.findMany({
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
  });

  const racine = personnes.find((p) => p.estMoi) ?? null;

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
        <>
          <div className="mt-8 overflow-x-auto pb-4">
            <div className="flex min-w-fit justify-center px-4">
              <NoeudArbre
                personne={racine}
                profondeur={0}
                map={new Map<string, PersonneArbreLite>(personnes.map((p) => [p.id, p]))}
              />
            </div>
          </div>
          {(() => {
            const idsAffiches = calculerIdsAffiches(
              racine.id,
              new Map<string, PersonneArbreLite>(personnes.map((p) => [p.id, p]))
            );
            const autres = personnes.filter((p) => !idsAffiches.has(p.id));
            if (autres.length === 0) return null;
            return (
              <section className="mt-4">
                <h2 className="font-titre text-base text-encre">{t("autresPersonnes")}</h2>
                <p className="mt-1 font-sans text-sm text-encre/60">{t("autresPersonnesConseil")}</p>
                <div className="mt-3 flex flex-wrap gap-3">
                  {autres.map((p) => (
                    <CartePersonne key={p.id} personne={p} />
                  ))}
                </div>
              </section>
            );
          })()}
        </>
      )}
    </div>
  );
}
