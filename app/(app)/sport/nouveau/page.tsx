import { getTranslations } from "next-intl/server";
import { requireSession } from "@/lib/auth";
import { createSeanceSportive } from "@/lib/actions/seances-sportives";
import { SeanceForm } from "@/components/sport/seance-form";

export default async function NouvelleSeancePage() {
  await requireSession();
  const t = await getTranslations("app.sport");
  return (
    <div>
      <h1 className="font-titre text-2xl text-encre">{t("nouveauTitre")}</h1>
      <SeanceForm action={createSeanceSportive} />
    </div>
  );
}
