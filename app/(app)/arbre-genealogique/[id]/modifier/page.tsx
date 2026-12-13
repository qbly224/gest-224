import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { modifierPersonneArbre, supprimerPersonneArbre } from "@/lib/actions/arbre-genealogique";
import { PersonneArbreForm } from "@/components/arbre-genealogique/personne-arbre-form";
import { BoutonSupprimer } from "@/components/forms/bouton-supprimer";

export default async function ModifierPersonneArbrePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await requireSession();
  const t = await getTranslations("app.arbreGenealogique");

  const personne = await prisma.personneArbre.findFirst({
    where: { id, tenantId: session.tenantId },
  });
  if (!personne) {
    notFound();
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-titre text-2xl text-encre">
          {personne.estMoi ? t("maFicheTitre") : t("modifierTitre", { prenom: personne.prenom })}
        </h1>
        <form action={supprimerPersonneArbre.bind(null, personne.id)}>
          <BoutonSupprimer
            confirmMessage={t("confirmSuppression", { prenom: personne.prenom })}
          />
        </form>
      </div>
      <PersonneArbreForm
        personne={personne}
        action={modifierPersonneArbre.bind(null, personne.id)}
        libelleSoumission={t("enregistrer")}
      />
    </div>
  );
}
