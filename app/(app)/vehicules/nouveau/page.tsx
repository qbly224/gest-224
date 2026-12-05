import { getTranslations } from "next-intl/server";
import { createVehiculePersonnel } from "@/lib/actions/vehicules-personnels";
import { VehiculeForm } from "@/components/vehicules/vehicule-form";

export default async function NouveauVehiculePage() {
  const t = await getTranslations("app.vehicules");
  return (
    <div>
      <h1 className="font-titre text-2xl text-encre">{t("nouveauTitre")}</h1>
      <VehiculeForm action={createVehiculePersonnel} />
    </div>
  );
}
