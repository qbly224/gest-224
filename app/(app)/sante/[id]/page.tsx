import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { updateRendezVousSante, supprimerRendezVousSante } from "@/lib/actions/rendez-vous-sante";
import { RendezVousForm } from "@/components/sante/rendez-vous-form";
import { BoutonSupprimer } from "@/components/forms/bouton-supprimer";

export default async function ModifierRendezVousPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await requireSession();
  const t = await getTranslations("app.sante");

  const rendezVous = await prisma.rendezVousSante.findFirst({
    where: { id, tenantId: session.tenantId },
  });

  if (!rendezVous) {
    notFound();
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-titre text-2xl text-encre">{t("modifierTitre")}</h1>
        <form action={supprimerRendezVousSante.bind(null, rendezVous.id)}>
          <BoutonSupprimer confirmMessage={t("confirmSuppression")} />
        </form>
      </div>
      <RendezVousForm rendezVous={rendezVous} action={updateRendezVousSante.bind(null, rendezVous.id)} />
    </div>
  );
}
