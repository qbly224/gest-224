import { getTranslations } from "next-intl/server";
import { requireSession } from "@/lib/auth";
import { createObjectifPersonnel } from "@/lib/actions/objectifs-personnels";
import { ObjectifForm } from "@/components/objectifs/objectif-form";

export default async function NouvelObjectifPage() {
  await requireSession();
  const t = await getTranslations("app.objectifs");
  return (
    <div>
      <h1 className="font-titre text-2xl text-encre">{t("nouveauTitre")}</h1>
      <ObjectifForm action={createObjectifPersonnel} />
    </div>
  );
}
