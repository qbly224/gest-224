import { getTranslations } from "next-intl/server";
import { requireSession } from "@/lib/auth";
import { createVoyagePersonnel } from "@/lib/actions/voyages-personnels";
import { VoyageForm } from "@/components/voyages/voyage-form";

export default async function NouveauVoyagePage() {
  await requireSession();
  const t = await getTranslations("app.voyages");
  return (
    <div>
      <h1 className="font-titre text-2xl text-encre">{t("nouveauTitre")}</h1>
      <VoyageForm action={createVoyagePersonnel} />
    </div>
  );
}
