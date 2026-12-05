import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { updateVoyagePersonnel, supprimerVoyagePersonnel } from "@/lib/actions/voyages-personnels";
import { VoyageForm } from "@/components/voyages/voyage-form";
import { BoutonSupprimer } from "@/components/forms/bouton-supprimer";

export default async function ModifierVoyagePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await requireSession();
  const t = await getTranslations("app.voyages");

  const voyage = await prisma.voyagePersonnel.findFirst({
    where: { id, tenantId: session.tenantId },
  });

  if (!voyage) {
    notFound();
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-titre text-2xl text-encre">{t("modifierTitre")}</h1>
        <form action={supprimerVoyagePersonnel.bind(null, voyage.id)}>
          <BoutonSupprimer confirmMessage={t("confirmSuppression")} />
        </form>
      </div>
      <VoyageForm
        voyage={{ ...voyage, budget: voyage.budget?.toString() ?? null }}
        action={updateVoyagePersonnel.bind(null, voyage.id)}
      />
    </div>
  );
}
