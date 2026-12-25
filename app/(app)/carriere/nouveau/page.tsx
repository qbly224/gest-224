import { getTranslations } from "next-intl/server";
import { requireSession } from "@/lib/auth";
import { createEtapeParcours } from "@/lib/actions/etapes-parcours";
import { EtapeForm } from "@/components/parcours/etape-form";

export default async function NouvelleEtapePage() {
  await requireSession();
  const t = await getTranslations("app.carriere");
  return (
    <div>
      <h1 className="font-titre text-2xl text-encre">{t("nouveauTitre")}</h1>
      <EtapeForm action={createEtapeParcours} />
    </div>
  );
}
