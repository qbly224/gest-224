import { getTranslations } from "next-intl/server";
import { requireSession } from "@/lib/auth";
import { createEvenementPersonnel } from "@/lib/actions/evenements-personnels";
import { EvenementForm } from "@/components/evenements-personnels/evenement-form";

export default async function NouvelEvenementPage() {
  await requireSession();
  const t = await getTranslations("app.calendrier");
  return (
    <div>
      <h1 className="font-titre text-2xl text-encre">{t("nouveauTitre")}</h1>
      <EvenementForm action={createEvenementPersonnel} />
    </div>
  );
}
