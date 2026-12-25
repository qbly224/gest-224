import { getTranslations } from "next-intl/server";
import { requireSession } from "@/lib/auth";
import { exigerAcces } from "@/lib/permissions";
import { createDepense } from "@/lib/actions/comptabilite";
import { DepenseForm } from "@/components/comptabilite/depense-form";

export default async function NouvelleDepensePage() {
  const session = await requireSession();
  exigerAcces(session.role, "depenses");
  const t = await getTranslations("app.depenses");
  return (
    <div>
      <h1 className="font-titre text-2xl text-encre">{t("nouveauTitre")}</h1>
      <DepenseForm action={createDepense} />
    </div>
  );
}
