import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { updateObjetPersonnel, supprimerObjetPersonnel } from "@/lib/actions/objets-personnels";
import { ObjetForm } from "@/components/objets/objet-form";
import { BoutonSupprimer } from "@/components/forms/bouton-supprimer";

export default async function ModifierObjetPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await requireSession();
  const t = await getTranslations("app.achats");

  const objet = await prisma.objetPersonnel.findFirst({
    where: { id, tenantId: session.tenantId },
  });

  if (!objet) {
    notFound();
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-titre text-2xl text-encre">{t("modifierTitre")}</h1>
        <form action={supprimerObjetPersonnel.bind(null, objet.id)}>
          <BoutonSupprimer confirmMessage={t("confirmSuppression")} />
        </form>
      </div>
      <ObjetForm
        objet={{ ...objet, prix: objet.prix?.toString() ?? null }}
        action={updateObjetPersonnel.bind(null, objet.id)}
      />
    </div>
  );
}
