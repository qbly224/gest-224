import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { exigerProprietaire } from "@/lib/automatisations/acces";
import { prisma } from "@/lib/prisma";
import { updateAutomatisation, supprimerAutomatisation } from "@/lib/actions/automatisations";
import { AutomatisationForm } from "@/components/automatisations/automatisation-form";
import { BoutonSupprimer } from "@/components/forms/bouton-supprimer";

export default async function ModifierAutomatisationPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await exigerProprietaire();
  const t = await getTranslations("app.automatisations");

  const automatisation = await prisma.automatisationPersonnelle.findFirst({
    where: { id, tenantId: session.tenantId },
  });

  if (!automatisation) {
    notFound();
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-titre text-2xl text-encre">{t("modifierTitre")}</h1>
        <form action={supprimerAutomatisation.bind(null, automatisation.id)}>
          <BoutonSupprimer confirmMessage={t("confirmSuppression")} />
        </form>
      </div>
      <AutomatisationForm
        typeCompte={session.typeCompte}
        automatisation={automatisation}
        action={updateAutomatisation.bind(null, automatisation.id)}
      />
    </div>
  );
}
