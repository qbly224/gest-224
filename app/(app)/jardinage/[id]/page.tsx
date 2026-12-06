import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { updatePlante, supprimerPlante } from "@/lib/actions/plantes";
import { PlanteForm } from "@/components/plantes/plante-form";
import { BoutonSupprimer } from "@/components/forms/bouton-supprimer";

export default async function ModifierPlantePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await requireSession();
  const t = await getTranslations("app.jardinage");

  const plante = await prisma.plantePersonnelle.findFirst({
    where: { id, tenantId: session.tenantId },
  });

  if (!plante) {
    notFound();
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-titre text-2xl text-encre">{t("modifierTitre")}</h1>
        <form action={supprimerPlante.bind(null, plante.id)}>
          <BoutonSupprimer confirmMessage={t("confirmSuppression")} />
        </form>
      </div>
      <PlanteForm plante={plante} action={updatePlante.bind(null, plante.id)} />
    </div>
  );
}
