import { getTranslations } from "next-intl/server";
import { createVetement } from "@/lib/actions/vetements";
import { VetementForm } from "@/components/vetements/vetement-form";

export default async function NouveauVetementPage() {
  const t = await getTranslations("app.gardeRobe");
  return (
    <div>
      <h1 className="font-titre text-2xl text-encre">{t("nouveauTitre")}</h1>
      <VetementForm action={createVetement} />
    </div>
  );
}
