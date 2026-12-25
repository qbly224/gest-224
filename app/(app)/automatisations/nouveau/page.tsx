import { getTranslations } from "next-intl/server";
import { createAutomatisation } from "@/lib/actions/automatisations";
import { AutomatisationForm } from "@/components/automatisations/automatisation-form";
import { exigerProprietaire } from "@/lib/automatisations/acces";

export default async function NouvelleAutomatisationPage() {
  const { typeCompte } = await exigerProprietaire();
  const t = await getTranslations("app.automatisations");
  return (
    <div>
      <h1 className="font-titre text-2xl text-encre">{t("nouveauTitre")}</h1>
      <AutomatisationForm typeCompte={typeCompte} action={createAutomatisation} />
    </div>
  );
}
