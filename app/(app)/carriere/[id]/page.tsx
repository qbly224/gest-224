import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { updateEtapeParcours, supprimerEtapeParcours } from "@/lib/actions/etapes-parcours";
import { EtapeForm } from "@/components/parcours/etape-form";
import { BoutonSupprimer } from "@/components/forms/bouton-supprimer";

export default async function ModifierEtapePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await requireSession();
  const t = await getTranslations("app.carriere");

  const etape = await prisma.etapeParcours.findFirst({
    where: { id, tenantId: session.tenantId },
  });

  if (!etape) {
    notFound();
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-titre text-2xl text-encre">{t("modifierTitre")}</h1>
        <form action={supprimerEtapeParcours.bind(null, etape.id)}>
          <BoutonSupprimer confirmMessage={t("confirmSuppression")} />
        </form>
      </div>
      <EtapeForm etape={etape} action={updateEtapeParcours.bind(null, etape.id)} />
    </div>
  );
}
