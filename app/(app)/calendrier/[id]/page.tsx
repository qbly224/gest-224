import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { updateEvenementPersonnel, supprimerEvenementPersonnel } from "@/lib/actions/evenements-personnels";
import { EvenementForm } from "@/components/evenements-personnels/evenement-form";
import { BoutonSupprimer } from "@/components/forms/bouton-supprimer";

export default async function ModifierEvenementPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await requireSession();
  const t = await getTranslations("app.calendrier");

  const evenement = await prisma.evenementPersonnel.findFirst({
    where: { id, tenantId: session.tenantId },
  });

  if (!evenement) {
    notFound();
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-titre text-2xl text-encre">{t("modifierTitre")}</h1>
        <form action={supprimerEvenementPersonnel.bind(null, evenement.id)}>
          <BoutonSupprimer confirmMessage={t("confirmSuppression")} />
        </form>
      </div>
      <EvenementForm evenement={evenement} action={updateEvenementPersonnel.bind(null, evenement.id)} />
    </div>
  );
}
