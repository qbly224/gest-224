import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { updateObjectifPersonnel, supprimerObjectifPersonnel } from "@/lib/actions/objectifs-personnels";
import { ObjectifForm } from "@/components/objectifs/objectif-form";
import { BoutonSupprimer } from "@/components/forms/bouton-supprimer";

export default async function ModifierObjectifPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await requireSession();
  const t = await getTranslations("app.objectifs");

  const objectif = await prisma.objectifPersonnel.findFirst({
    where: { id, tenantId: session.tenantId },
  });

  if (!objectif) {
    notFound();
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-titre text-2xl text-encre">{t("modifierTitre")}</h1>
        <form action={supprimerObjectifPersonnel.bind(null, objectif.id)}>
          <BoutonSupprimer confirmMessage={t("confirmSuppression")} />
        </form>
      </div>
      <ObjectifForm objectif={objectif} action={updateObjectifPersonnel.bind(null, objectif.id)} />
    </div>
  );
}
