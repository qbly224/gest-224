import { getTranslations } from "next-intl/server";
import { requireSession } from "@/lib/auth";
import { createTache } from "@/lib/actions/taches";
import { TacheForm } from "@/components/taches/tache-form";

export default async function NouvelleTachePage() {
  await requireSession();
  const t = await getTranslations("app.taches");
  return (
    <div>
      <h1 className="font-titre text-2xl text-encre">{t("nouveauTitre")}</h1>
      <TacheForm action={createTache} />
    </div>
  );
}
