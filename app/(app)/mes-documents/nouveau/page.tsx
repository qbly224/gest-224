import { getTranslations } from "next-intl/server";
import { DocumentPersonnelForm } from "@/components/documents-personnels/document-form";

export default async function NouveauDocumentPersonnelPage() {
  const t = await getTranslations("app.mesDocuments");
  return (
    <div>
      <h1 className="font-titre text-2xl text-encre">{t("nouveauTitre")}</h1>
      <DocumentPersonnelForm />
    </div>
  );
}
