import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { updateContactPersonnel, supprimerContactPersonnel } from "@/lib/actions/contacts-personnels";
import { ContactForm } from "@/components/contacts/contact-form";
import { BoutonSupprimer } from "@/components/forms/bouton-supprimer";

export default async function ModifierContactPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await requireSession();
  const t = await getTranslations("app.contacts");

  const contact = await prisma.contactPersonnel.findFirst({
    where: { id, tenantId: session.tenantId },
  });

  if (!contact) {
    notFound();
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-titre text-2xl text-encre">{t("modifierTitre")}</h1>
        <form action={supprimerContactPersonnel.bind(null, contact.id)}>
          <BoutonSupprimer confirmMessage={t("confirmSuppression")} />
        </form>
      </div>
      <ContactForm contact={contact} action={updateContactPersonnel.bind(null, contact.id)} />
    </div>
  );
}
