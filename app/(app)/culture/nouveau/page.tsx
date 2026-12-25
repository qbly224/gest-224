import { getTranslations } from "next-intl/server";
import { requireSession } from "@/lib/auth";
import { createOeuvreCulturelle } from "@/lib/actions/oeuvres-culturelles";
import { OeuvreForm } from "@/components/culture/oeuvre-form";

export default async function NouvelleOeuvrePage() {
  await requireSession();
  const t = await getTranslations("app.culture");
  return (
    <div>
      <h1 className="font-titre text-2xl text-encre">{t("nouveauTitre")}</h1>
      <OeuvreForm action={createOeuvreCulturelle} />
    </div>
  );
}
