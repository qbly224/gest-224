import { getTranslations } from "next-intl/server";
import { createLogementPersonnel } from "@/lib/actions/logements-personnels";
import { LogementForm } from "@/components/logements/logement-form";

export default async function NouveauLogementPage() {
  const t = await getTranslations("app.logements");
  return (
    <div>
      <h1 className="font-titre text-2xl text-encre">{t("nouveauTitre")}</h1>
      <LogementForm action={createLogementPersonnel} />
    </div>
  );
}
