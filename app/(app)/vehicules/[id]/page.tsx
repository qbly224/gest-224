import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { updateVehiculePersonnel, supprimerVehiculePersonnel } from "@/lib/actions/vehicules-personnels";
import { VehiculeForm } from "@/components/vehicules/vehicule-form";
import { BoutonSupprimer } from "@/components/forms/bouton-supprimer";

export default async function ModifierVehiculePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await requireSession();
  const t = await getTranslations("app.vehicules");

  const vehicule = await prisma.vehiculePersonnel.findFirst({
    where: { id, tenantId: session.tenantId },
  });

  if (!vehicule) {
    notFound();
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-titre text-2xl text-encre">{t("modifierTitre")}</h1>
        <form action={supprimerVehiculePersonnel.bind(null, vehicule.id)}>
          <BoutonSupprimer confirmMessage={t("confirmSuppression")} />
        </form>
      </div>
      <VehiculeForm vehicule={vehicule} action={updateVehiculePersonnel.bind(null, vehicule.id)} />
    </div>
  );
}
