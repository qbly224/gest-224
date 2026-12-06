import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { updateBienSuccession, supprimerBienSuccession } from "@/lib/actions/succession";
import { BienForm } from "@/components/succession/bien-form";
import { BoutonSupprimer } from "@/components/forms/bouton-supprimer";

export default async function ModifierBienPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await requireSession();
  const t = await getTranslations("app.succession");

  const [bien, documents] = await Promise.all([
    prisma.bienSuccession.findFirst({
      where: { id, tenantId: session.tenantId },
    }),
    prisma.documentPersonnel.findMany({
      where: { tenantId: session.tenantId },
      select: { id: true, titre: true },
      orderBy: { titre: "asc" },
    }),
  ]);

  if (!bien) {
    notFound();
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-titre text-2xl text-encre">{t("modifierBienTitre")}</h1>
        <form action={supprimerBienSuccession.bind(null, bien.id)}>
          <BoutonSupprimer confirmMessage={t("confirmSuppressionBien")} />
        </form>
      </div>
      <BienForm
        bien={{ ...bien, valeurEstimee: bien.valeurEstimee?.toString() ?? null }}
        documents={documents}
        action={updateBienSuccession.bind(null, bien.id)}
      />
    </div>
  );
}
