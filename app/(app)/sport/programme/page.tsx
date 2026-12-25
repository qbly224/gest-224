import { getTranslations } from "next-intl/server";
import { requireSession } from "@/lib/auth";
import { ProgrammeForm } from "@/components/sport/programme-form";

export default async function ProgrammeSportifPage() {
  await requireSession();
  const t = await getTranslations("app.sport");
  return (
    <div>
      <h1 className="font-titre text-2xl text-encre">{t("programmeTitre")}</h1>
      <p className="mt-1 font-sans text-sm text-encre/70">{t("programmeIntro")}</p>
      <ProgrammeForm />
    </div>
  );
}
