import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export default async function ContactsPage() {
  const session = await requireSession();
  const t = await getTranslations("app.contacts");

  const contacts = await prisma.contactPersonnel.findMany({
    where: { tenantId: session.tenantId },
    orderBy: [{ prenom: "asc" }, { nom: "asc" }],
  });

  const relationLabel = (relation: string) =>
    t(`relation${relation.charAt(0).toUpperCase()}${relation.slice(1)}`);

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-titre text-2xl text-encre">{t("titre")}</h1>
        <Link
          href="/contacts/nouveau"
          className="rounded-sm bg-encre px-4 py-2 font-sans text-sm font-medium text-ivoire hover:bg-encre-light"
        >
          {t("nouveauBouton")}
        </Link>
      </div>

      {contacts.length === 0 ? (
        <p className="mt-8 font-sans text-sm text-encre/75">{t("emptyDefault")}</p>
      ) : (
        <ul className="mt-6 divide-y divide-encre/10">
          {contacts.map((contact) => (
            <li key={contact.id} className="flex items-center justify-between gap-3 py-3">
              <Link href={`/contacts/${contact.id}`} className="font-sans text-sm text-encre hover:underline">
                {contact.prenom} {contact.nom}
              </Link>
              <span className="font-mono text-xs text-encre/60">{relationLabel(contact.relation)}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
