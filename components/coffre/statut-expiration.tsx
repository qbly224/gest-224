import { getTranslations, getLocale } from "next-intl/server";
import { joursAvantExpiration } from "@/lib/coffre/commun";
import { jourDe } from "@/lib/jour";
import { formatDate } from "@/lib/format";
import type { Locale } from "@/i18n/config";

export async function StatutExpiration({ date }: { date: Date | null }) {
  if (!date) return null;
  const t = await getTranslations("app.coffre");
  const locale = (await getLocale()) as Locale;
  const jours = joursAvantExpiration(date, jourDe(new Date()));
  const couleur = jours < 0 ? "bg-red-50 text-red-700" : jours <= 30 ? "bg-amber-50 text-amber-800" : "bg-encre/5 text-encre/75";
  const jour = formatDate(date, locale, { dateStyle: "medium", timeZone: "UTC" });
  return (
    <span className={`inline-block rounded-sm px-2 py-0.5 font-sans text-xs ${couleur}`}>
      {jours < 0 ? t("expire", { date: jour }) : jours <= 30 ? t("expireBientot", { jours }) : t("valableJusqua", { date: jour })}
    </span>
  );
}
