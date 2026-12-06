import { getTranslations } from "next-intl/server";
import { createAutomatisation } from "@/lib/actions/automatisations";
import { AutomatisationForm } from "@/components/automatisations/automatisation-form";

export default async function NouvelleAutomatisationPage() {
  const t = await getTranslations("app.automatisations");
  return (
    <div>
      <h1 className="font-titre text-2xl text-encre">{t("nouveauTitre")}</h1>
      <AutomatisationForm action={createAutomatisation} />
    </div>
  );
}
