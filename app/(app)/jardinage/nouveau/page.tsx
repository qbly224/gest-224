import { getTranslations } from "next-intl/server";
import { createPlante } from "@/lib/actions/plantes";
import { PlanteForm } from "@/components/plantes/plante-form";

export default async function NouvellePlantePage() {
  const t = await getTranslations("app.jardinage");
  return (
    <div>
      <h1 className="font-titre text-2xl text-encre">{t("nouveauTitre")}</h1>
      <PlanteForm action={createPlante} />
    </div>
  );
}
