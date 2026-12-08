import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { getTranslations, getLocale } from "next-intl/server";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatDate, formatEuros } from "@/lib/format";
import { EmptyState } from "@/components/ui/empty-state";
import type { Locale } from "@/i18n/config";

const JOURS_ALERTE = 30;

function BadgeGarantie({ date, t }: { date: Date; t: (cle: string) => string }) {
  const joursRestants = Math.floor((date.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
  const niveau = joursRestants < 0 ? "expiree" : joursRestants <= JOURS_ALERTE ? "bientot" : "ajour";
  return (
    <span
      className={`rounded-full px-2 py-0.5 font-sans text-[11px] ${
        niveau === "expiree"
          ? "bg-red-50 text-red-700"
          : niveau === "bientot"
            ? "bg-accentAssociation-soft text-accentAssociation"
            : "bg-accentEntreprise-soft text-accentEntreprise"
      }`}
    >
      {t(niveau === "expiree" ? "garantieExpiree" : niveau === "bientot" ? "garantieBientot" : "garantieAJour")}
    </span>
  );
}

export default async function AchatsPage() {
  const session = await requireSession();
  const t = await getTranslations("app.achats");
  const locale = (await getLocale()) as Locale;

  const [souhaites, possedes] = await Promise.all([
    prisma.objetPersonnel.findMany({
      where: { tenantId: session.tenantId, statut: "souhaite" },
      orderBy: { createdAt: "desc" },
    }),
    prisma.objetPersonnel.findMany({
      where: { tenantId: session.tenantId, statut: "achete" },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-titre text-2xl text-encre">{t("titre")}</h1>
        <Link
          href="/achats/nouveau"
          className="rounded-sm bg-encre px-4 py-2 font-sans text-sm font-medium text-ivoire hover:bg-encre-light"
        >
          {t("nouveauBouton")}
        </Link>
      </div>

      {souhaites.length === 0 && possedes.length === 0 ? (
        <EmptyState icon={ShoppingBag} titre={t("emptyDefault")} description={t("emptyConseil")} />
      ) : (
        <>
          <h2 className="mt-8 font-titre text-lg text-encre">{t("listeSouhaits")}</h2>
          {souhaites.length === 0 ? (
            <p className="mt-3 font-sans text-sm text-encre/75">{t("emptySouhaits")}</p>
          ) : (
            <div className="mt-3 flex gap-3 overflow-x-auto pb-2">
              {souhaites.map((objet) => (
                <Link
                  key={objet.id}
                  href={`/achats/${objet.id}`}
                  className="flex w-44 shrink-0 flex-col rounded-sm border border-encre/15 bg-surface p-3 shadow-sm hover:border-encre/30"
                >
                  <p className="truncate font-sans text-sm text-encre" title={objet.nom}>
                    {objet.nom}
                  </p>
                  {objet.prix !== null && (
                    <p className="mt-1 font-mono text-xs text-encre/70">{formatEuros(Number(objet.prix), locale)}</p>
                  )}
                </Link>
              ))}
            </div>
          )}

          <h2 className="mt-10 font-titre text-lg text-encre">{t("inventaire")}</h2>
          {possedes.length === 0 ? (
            <p className="mt-3 font-sans text-sm text-encre/75">{t("emptyInventaire")}</p>
          ) : (
            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {possedes.map((objet) => (
                <Link
                  key={objet.id}
                  href={`/achats/${objet.id}`}
                  className="flex flex-col rounded-sm border border-encre/15 bg-surface p-4 shadow-sm hover:border-encre/30"
                >
                  <p className="font-sans text-sm text-encre">{objet.nom}</p>
                  <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs text-encre/60">
                    {objet.dateAchat && <span>{formatDate(objet.dateAchat, locale, { dateStyle: "long" })}</span>}
                    {objet.prix !== null && <span>{formatEuros(Number(objet.prix), locale)}</span>}
                  </div>
                  {objet.finGarantie && (
                    <div className="mt-2">
                      <BadgeGarantie date={objet.finGarantie} t={t} />
                    </div>
                  )}
                </Link>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
