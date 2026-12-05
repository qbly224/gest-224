import { getTranslations } from "next-intl/server";
import { createObjetPersonnel } from "@/lib/actions/objets-personnels";
import { ObjetForm } from "@/components/objets/objet-form";

export default async function NouvelObjetPage() {
  const t = await getTranslations("app.achats");
  return (
    <div>
      <h1 className="font-titre text-2xl text-encre">{t("nouveauTitre")}</h1>
      <ObjetForm action={createObjetPersonnel} />
    </div>
  );
}
