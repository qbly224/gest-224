import { getTranslations } from "next-intl/server";
import { exigerCoffre } from "@/lib/coffre/acces";
import { CATEGORIES } from "@/lib/coffre/commun";
import { AjoutForm } from "@/components/coffre/formulaires";

export default async function NouveauDocumentsPage() {
  const acces = await exigerCoffre("organisation");
  const t = await getTranslations("app.documents");
  return (
    <div className="max-w-xl">
      <h1 className="font-titre text-2xl text-encre">{t("nouveauTitre")}</h1>
      <AjoutForm coffre="organisation" categories={CATEGORIES[acces.tenant.typeCompte]} />
    </div>
  );
}
