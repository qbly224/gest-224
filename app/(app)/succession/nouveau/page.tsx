import { getTranslations } from "next-intl/server";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { createBienSuccession } from "@/lib/actions/succession";
import { BienForm } from "@/components/succession/bien-form";

export default async function NouveauBienPage() {
  const session = await requireSession();
  const t = await getTranslations("app.succession");

  const documents = await prisma.documentPersonnel.findMany({
    where: { tenantId: session.tenantId },
    select: { id: true, titre: true },
    orderBy: { titre: "asc" },
  });

  return (
    <div>
      <h1 className="font-titre text-2xl text-encre">{t("nouveauBienTitre")}</h1>
      <BienForm documents={documents} action={createBienSuccession} />
    </div>
  );
}
