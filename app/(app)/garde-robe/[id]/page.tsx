import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { updateVetement, supprimerVetement } from "@/lib/actions/vetements";
import { VetementForm } from "@/components/vetements/vetement-form";
import { BoutonSupprimer } from "@/components/forms/bouton-supprimer";

export default async function ModifierVetementPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await requireSession();
  const t = await getTranslations("app.gardeRobe");

  const vetement = await prisma.vetementPersonnel.findFirst({
    where: { id, tenantId: session.tenantId },
  });

  if (!vetement) {
    notFound();
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-titre text-2xl text-encre">{t("modifierTitre")}</h1>
        <form action={supprimerVetement.bind(null, vetement.id)}>
          <BoutonSupprimer confirmMessage={t("confirmSuppression")} />
        </form>
      </div>
      <VetementForm vetement={vetement} action={updateVetement.bind(null, vetement.id)} />
    </div>
  );
}
