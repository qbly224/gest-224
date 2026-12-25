import { getLocale, getTranslations } from "next-intl/server";
import type { MessageAssistance, StatutAssistance } from "@prisma/client";
import { formatDate } from "@/lib/format";
import type { Locale } from "@/i18n/config";

const COULEURS: Record<StatutAssistance, string> = {
  ouverte: "bg-amber-50 text-amber-800",
  repondue: "bg-green-50 text-green-800",
  resolue: "bg-encre/5 text-encre/75",
};

export async function StatutDemande({ statut }: { statut: StatutAssistance }) {
  const t = await getTranslations("app.assistance.statuts");
  return (
    <span className={`inline-block rounded-sm px-2 py-0.5 font-sans text-xs ${COULEURS[statut]}`}>{t(statut)}</span>
  );
}

export async function Fil({ messages, auteur }: { messages: MessageAssistance[]; auteur: string }) {
  const t = await getTranslations("app.assistance");
  const locale = (await getLocale()) as Locale;
  return (
    <ol className="space-y-3">
      {messages.map((m) => (
        <li
          key={m.id}
          className={`rounded-sm border p-4 ${m.deLEquipe ? "border-encre/30 bg-encre/5" : "border-encre/15 bg-surface"}`}
        >
          <p className="font-sans text-xs text-encre/70">
            <span className="font-medium text-encre">{m.deLEquipe ? t("equipe") : auteur}</span>
            {" · "}
            {formatDate(m.createdAt, locale, { dateStyle: "medium", timeStyle: "short", timeZone: "Europe/Paris" })}
          </p>
          <p className="mt-2 whitespace-pre-wrap break-words font-sans text-sm text-encre">{m.contenu}</p>
        </li>
      ))}
    </ol>
  );
}
