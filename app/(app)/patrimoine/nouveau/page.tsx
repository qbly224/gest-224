import { getTranslations } from "next-intl/server";
import { createActifPatrimonial } from "@/lib/actions/patrimoine";
import { ActifForm } from "@/components/patrimoine/actif-form";

export default async function NouvelActifPage() {
  const t = await getTranslations("app.patrimoine");
  return (
    <div>
      <h1 className="font-titre text-2xl text-encre">{t("nouveauTitre")}</h1>
      <ActifForm action={createActifPatrimonial} />
    </div>
  );
}
