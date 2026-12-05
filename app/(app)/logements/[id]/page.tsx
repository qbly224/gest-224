import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { updateLogementPersonnel, supprimerLogementPersonnel } from "@/lib/actions/logements-personnels";
import { LogementForm } from "@/components/logements/logement-form";
import { BoutonSupprimer } from "@/components/forms/bouton-supprimer";

export default async function ModifierLogementPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await requireSession();
  const t = await getTranslations("app.logements");

  const logement = await prisma.logementPersonnel.findFirst({
    where: { id, tenantId: session.tenantId },
  });

  if (!logement) {
    notFound();
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-titre text-2xl text-encre">{t("modifierTitre")}</h1>
        <form action={supprimerLogementPersonnel.bind(null, logement.id)}>
          <BoutonSupprimer confirmMessage={t("confirmSuppression")} />
        </form>
      </div>
      <LogementForm logement={logement} action={updateLogementPersonnel.bind(null, logement.id)} />
    </div>
  );
}
