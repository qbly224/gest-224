import { getTranslations } from "next-intl/server";
import { requireSession } from "@/lib/auth";
import { createPersonneConfiance } from "@/lib/actions/succession";
import { PersonneConfianceForm } from "@/components/succession/personne-confiance-form";

export default async function NouvellePersonnePage() {
  await requireSession();
  const t = await getTranslations("app.succession");
  return (
    <div>
      <h1 className="font-titre text-2xl text-encre">{t("nouvellePersonneTitre")}</h1>
      <PersonneConfianceForm action={createPersonneConfiance} />
    </div>
  );
}
