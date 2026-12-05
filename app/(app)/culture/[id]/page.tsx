import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { updateOeuvreCulturelle, supprimerOeuvreCulturelle } from "@/lib/actions/oeuvres-culturelles";
import { OeuvreForm } from "@/components/culture/oeuvre-form";
import { BoutonSupprimer } from "@/components/forms/bouton-supprimer";

export default async function ModifierOeuvrePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await requireSession();
  const t = await getTranslations("app.culture");

  const oeuvre = await prisma.oeuvreCulturelle.findFirst({
    where: { id, tenantId: session.tenantId },
  });

  if (!oeuvre) {
    notFound();
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-titre text-2xl text-encre">{t("modifierTitre")}</h1>
        <form action={supprimerOeuvreCulturelle.bind(null, oeuvre.id)}>
          <BoutonSupprimer confirmMessage={t("confirmSuppression")} />
        </form>
      </div>
      <OeuvreForm oeuvre={oeuvre} action={updateOeuvreCulturelle.bind(null, oeuvre.id)} />
    </div>
  );
}
