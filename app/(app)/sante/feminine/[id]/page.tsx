import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { updateSuiviCycle, supprimerSuiviCycle } from "@/lib/actions/suivi-cycle";
import { dechiffrerOptionnel } from "@/lib/crypto-sensible";
import { SuiviCycleForm } from "@/components/sante/suivi-cycle-form";
import { BoutonSupprimer } from "@/components/forms/bouton-supprimer";

export default async function ModifierSuiviCyclePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await requireSession();
  const t = await getTranslations("app.santeFeminine");

  const suivi = await prisma.suiviCycle.findFirst({
    where: { id, tenantId: session.tenantId },
  });

  if (!suivi) {
    notFound();
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-titre text-2xl text-encre">{t("modifierTitre")}</h1>
        <form action={supprimerSuiviCycle.bind(null, suivi.id)}>
          <BoutonSupprimer confirmMessage={t("confirmSuppression")} />
        </form>
      </div>
      <SuiviCycleForm
        suivi={{
          dateDebut: suivi.dateDebut,
          dateFin: suivi.dateFin,
          intensite: suivi.intensite,
          symptomes: dechiffrerOptionnel(suivi.symptomes),
          humeur: dechiffrerOptionnel(suivi.humeur),
          notes: dechiffrerOptionnel(suivi.notes),
        }}
        action={updateSuiviCycle.bind(null, suivi.id)}
      />
    </div>
  );
}
