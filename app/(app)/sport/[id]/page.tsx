import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { updateSeanceSportive, supprimerSeanceSportive } from "@/lib/actions/seances-sportives";
import { SeanceForm } from "@/components/sport/seance-form";
import { BoutonSupprimer } from "@/components/forms/bouton-supprimer";

export default async function ModifierSeancePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await requireSession();
  const t = await getTranslations("app.sport");

  const seance = await prisma.seanceSportive.findFirst({
    where: { id, tenantId: session.tenantId },
  });

  if (!seance) {
    notFound();
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-titre text-2xl text-encre">{t("modifierTitre")}</h1>
        <form action={supprimerSeanceSportive.bind(null, seance.id)}>
          <BoutonSupprimer confirmMessage={t("confirmSuppression")} />
        </form>
      </div>
      <SeanceForm seance={seance} action={updateSeanceSportive.bind(null, seance.id)} />
    </div>
  );
}
