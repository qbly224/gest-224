import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { updatePersonneConfiance, supprimerPersonneConfiance } from "@/lib/actions/succession";
import { PersonneConfianceForm } from "@/components/succession/personne-confiance-form";
import { BoutonSupprimer } from "@/components/forms/bouton-supprimer";

export default async function ModifierPersonnePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await requireSession();
  const t = await getTranslations("app.succession");

  const personne = await prisma.personneConfianceSuccession.findFirst({
    where: { id, tenantId: session.tenantId },
  });

  if (!personne) {
    notFound();
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-titre text-2xl text-encre">{t("modifierPersonneTitre")}</h1>
        <form action={supprimerPersonneConfiance.bind(null, personne.id)}>
          <BoutonSupprimer confirmMessage={t("confirmSuppressionPersonne")} />
        </form>
      </div>
      <PersonneConfianceForm
        personne={personne}
        action={updatePersonneConfiance.bind(null, personne.id)}
      />
    </div>
  );
}
