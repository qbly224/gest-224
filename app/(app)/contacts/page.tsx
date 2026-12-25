import Link from "next/link";
import { Users } from "lucide-react";
import { getTranslations, getLocale } from "next-intl/server";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/format";
import { EmptyState } from "@/components/ui/empty-state";
import type { Locale } from "@/i18n/config";
import type { ContactPersonnel, RelationContact } from "@prisma/client";

const COULEURS_PAR_RELATION: Record<RelationContact, { bg: string; text: string }> = {
  famille: { bg: "bg-accentAssociation-soft", text: "text-accentAssociation" },
  ami: { bg: "bg-accentPersonnel-soft", text: "text-accentPersonnel" },
  collegue: { bg: "bg-accentEntreprise-soft", text: "text-accentEntreprise" },
  connaissance: { bg: "bg-encre/10", text: "text-encre/60" },
  autre: { bg: "bg-encre/10", text: "text-encre/60" },
};

const ORDRE_RELATIONS: RelationContact[] = ["famille", "ami", "collegue", "connaissance", "autre"];

function Avatar({ contact }: { contact: ContactPersonnel }) {
  const initiales = `${contact.prenom.charAt(0)}${contact.nom?.charAt(0) ?? ""}`.toUpperCase();
  const couleurs = COULEURS_PAR_RELATION[contact.relation];
  return (
    <div
      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full font-sans text-xs font-medium ${couleurs.bg} ${couleurs.text}`}
    >
      {initiales}
    </div>
  );
}

// Prochain anniversaire : compare jour/mois uniquement, peu importe l'année
// de naissance enregistrée.
function joursAvantAnniversaire(dateAnniversaire: Date): number {
  const aujourdhui = new Date();
  aujourdhui.setHours(0, 0, 0, 0);
  const prochain = new Date(aujourdhui.getFullYear(), dateAnniversaire.getMonth(), dateAnniversaire.getDate());
  if (prochain.getTime() < aujourdhui.getTime()) {
    prochain.setFullYear(prochain.getFullYear() + 1);
  }
  return Math.round((prochain.getTime() - aujourdhui.getTime()) / (1000 * 60 * 60 * 24));
}

export default async function ContactsPage() {
  const session = await requireSession();
  const t = await getTranslations("app.contacts");
  const tImport = await getTranslations("app.import");
  const locale = (await getLocale()) as Locale;

  const contacts = await prisma.contactPersonnel.findMany({
    where: { tenantId: session.tenantId },
    orderBy: [{ prenom: "asc" }, { nom: "asc" }],
  });

  const relationLabel = (relation: string) =>
    t(`relation${relation.charAt(0).toUpperCase()}${relation.slice(1)}`);

  const prochainsAnniversaires = contacts
    .filter((c) => c.dateAnniversaire)
    .map((c) => ({ contact: c, jours: joursAvantAnniversaire(c.dateAnniversaire!) }))
    .filter((c) => c.jours <= 60)
    .sort((a, b) => a.jours - b.jours)
    .slice(0, 6);

  const parRelation = new Map<RelationContact, ContactPersonnel[]>();
  for (const contact of contacts) {
    parRelation.set(contact.relation, [...(parRelation.get(contact.relation) ?? []), contact]);
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-titre text-2xl text-encre">{t("titre")}</h1>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/importer?type=contacts"
            className="rounded-sm border border-encre/30 px-4 py-2 font-sans text-sm text-encre hover:bg-encre/5"
          >
            {tImport("bouton")}
          </Link>
          <Link
            href="/contacts/nouveau"
            className="rounded-sm bg-encre px-4 py-2 font-sans text-sm font-medium text-ivoire hover:bg-encre-light"
          >
            {t("nouveauBouton")}
          </Link>
        </div>
      </div>

      {contacts.length === 0 ? (
        <EmptyState icon={Users} titre={t("emptyDefault")} description={t("emptyConseil")} />
      ) : (
        <>
          {prochainsAnniversaires.length > 0 && (
            <div className="mt-8">
              <h2 className="font-titre text-lg text-encre">{t("prochainsAnniversaires")}</h2>
              <div className="mt-3 flex gap-3 overflow-x-auto pb-2">
                {prochainsAnniversaires.map(({ contact, jours }) => (
                  <Link
                    key={contact.id}
                    href={`/contacts/${contact.id}`}
                    className="flex w-36 shrink-0 flex-col items-center rounded-sm border border-encre/15 bg-surface p-3 text-center shadow-sm hover:border-encre/30"
                  >
                    <Avatar contact={contact} />
                    <p className="mt-2 truncate font-sans text-sm text-encre">
                      {contact.prenom} {contact.nom}
                    </p>
                    <p className="font-mono text-[11px] text-encre/60">
                      {formatDate(contact.dateAnniversaire!, locale, { day: "numeric", month: "long" })}
                    </p>
                    <span className="mt-1 rounded-full bg-accentPersonnel-soft px-2 py-0.5 font-sans text-[10px] text-accentPersonnel">
                      {jours === 0 ? t("aujourdhui") : jours === 1 ? t("demain") : t("dansNJours", { nombre: jours })}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          )}

          <div className="mt-8 space-y-6">
            {ORDRE_RELATIONS.map((relation) => {
              const items = parRelation.get(relation) ?? [];
              if (items.length === 0) return null;
              return (
                <div key={relation}>
                  <h2 className="font-titre text-sm uppercase tracking-wide text-encre/60">
                    {relationLabel(relation)}
                  </h2>
                  <ul className="mt-2 divide-y divide-encre/10">
                    {items.map((contact) => (
                      <li key={contact.id} className="flex items-center gap-3 py-2.5">
                        <Avatar contact={contact} />
                        <Link
                          href={`/contacts/${contact.id}`}
                          className="font-sans text-sm text-encre hover:underline"
                        >
                          {contact.prenom} {contact.nom}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
