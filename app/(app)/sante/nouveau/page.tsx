import { getTranslations } from "next-intl/server";
import { requireSession } from "@/lib/auth";
import { createRendezVousSante } from "@/lib/actions/rendez-vous-sante";
import { RendezVousForm } from "@/components/sante/rendez-vous-form";

export default async function NouveauRendezVousPage() {
  await requireSession();
  const t = await getTranslations("app.sante");
  return (
    <div>
      <h1 className="font-titre text-2xl text-encre">{t("nouveauTitre")}</h1>
      <RendezVousForm action={createRendezVousSante} />
    </div>
  );
}
