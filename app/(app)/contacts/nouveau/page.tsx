import { getTranslations } from "next-intl/server";
import { requireSession } from "@/lib/auth";
import { createContactPersonnel } from "@/lib/actions/contacts-personnels";
import { ContactForm } from "@/components/contacts/contact-form";

export default async function NouveauContactPage() {
  await requireSession();
  const t = await getTranslations("app.contacts");
  return (
    <div>
      <h1 className="font-titre text-2xl text-encre">{t("nouveauTitre")}</h1>
      <ContactForm action={createContactPersonnel} />
    </div>
  );
}
