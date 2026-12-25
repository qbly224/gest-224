import { getTranslations } from "next-intl/server";
import { requireSession } from "@/lib/auth";
import { createObjetPersonnel } from "@/lib/actions/objets-personnels";
import { ObjetForm } from "@/components/objets/objet-form";

export default async function NouvelObjetPage() {
  await requireSession();
  const t = await getTranslations("app.achats");
  return (
    <div>
      <h1 className="font-titre text-2xl text-encre">{t("nouveauTitre")}</h1>
      <ObjetForm action={createObjetPersonnel} />
    </div>
  );
}
