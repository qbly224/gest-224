import Link from "next/link";
import { CalendarDays, MapPin, Users } from "lucide-react";
import { getTranslations, getLocale } from "next-intl/server";
import { requireSession } from "@/lib/auth";
import { exigerAcces } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";
import { EmptyState } from "@/components/ui/empty-state";
import { formatDate } from "@/lib/format";
import type { Locale } from "@/i18n/config";

export default async function ReunionsPage() {
  const session = await requireSession();
  exigerAcces(session.role, "reunions");
  const t = await getTranslations("app.reunions");
  const locale = (await getLocale()) as Locale;

  const reunions = await prisma.reunion.findMany({
    where: { tenantId: session.tenantId },
    orderBy: { date: "desc" },
    include: { _count: { select: { participants: true } } },
  });

  const maintenant = new Date();
  const aVenir = reunions.filter((r) => r.date >= maintenant).sort((a, b) => a.date.getTime() - b.date.getTime());
  const passees = reunions.filter((r) => r.date < maintenant);

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-titre text-2xl text-encre">{t("titre")}</h1>
        <Link
          href="/reunions/nouveau"
          className="rounded-sm bg-encre px-4 py-2 font-sans text-sm font-medium text-ivoire hover:bg-encre-light"
        >
          {t("nouveauBouton")}
        </Link>
      </div>

      {reunions.length === 0 ? (
        <EmptyState
          icon={CalendarDays}
          titre={t("emptyDefault")}
          description={t("emptyConseil")}
          accentClassName="bg-accentAssociation-soft text-accentAssociation"
        />
      ) : (
        <>
          <h2 className="mt-8 font-titre text-lg text-encre">{t("aVenir")}</h2>
          {aVenir.length === 0 ? (
            <p className="mt-3 font-sans text-sm text-encre/75">{t("emptyDefault")}</p>
          ) : (
            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {aVenir.map((reunion) => {
                const minuitAujourdhui = new Date();
                minuitAujourdhui.setHours(0, 0, 0, 0);
                const minuitReunion = new Date(reunion.date);
                minuitReunion.setHours(0, 0, 0, 0);
                const joursRestants = Math.round(
                  (minuitReunion.getTime() - minuitAujourdhui.getTime()) / (1000 * 60 * 60 * 24)
                );
                const libelleCompteur =
                  joursRestants <= 0
                    ? t("aujourdhui")
                    : joursRestants === 1
                      ? t("demain")
                      : t("dansNJours", { nombre: joursRestants });
                return (
                  <Link
                    key={reunion.id}
                    href={`/reunions/${reunion.id}`}
                    className="flex flex-col rounded-sm border border-encre/15 bg-surface p-4 shadow-sm hover:border-encre/30"
                  >
                    <span
                      className={`w-fit rounded-full px-2 py-0.5 font-sans text-[11px] ${
                        joursRestants <= 1
                          ? "bg-accentAssociation-soft text-accentAssociation"
                          : "bg-accentPersonnel-soft text-accentPersonnel"
                      }`}
                    >
                      {libelleCompteur}
                    </span>
                    <p className="mt-2 font-sans text-sm text-encre">{reunion.titre}</p>
                    <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs text-encre/60">
                      <span>{formatDate(reunion.date, locale, { dateStyle: "long", timeStyle: "short" })}</span>
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 font-sans text-xs text-encre/60">
                      {reunion.lieu && (
                        <span className="inline-flex items-center gap-1">
                          <MapPin size={12} strokeWidth={1.75} />
                          {reunion.lieu}
                        </span>
                      )}
                      {reunion._count.participants > 0 && (
                        <span className="inline-flex items-center gap-1">
                          <Users size={12} strokeWidth={1.75} />
                          {t("nbParticipants", { count: reunion._count.participants })}
                        </span>
                      )}
                    </div>
                  </Link>
                );
              })}
            </div>
          )}

          {passees.length > 0 && (
            <>
              <h2 className="mt-10 font-titre text-lg text-encre">{t("passees")}</h2>
              <ul className="mt-3 divide-y divide-encre/10">
                {passees.map((reunion) => (
                  <li key={reunion.id} className="py-3">
                    <Link
                      href={`/reunions/${reunion.id}`}
                      className="font-sans text-sm text-encre/80 hover:underline"
                    >
                      {reunion.titre}
                    </Link>
                    <span className="ml-2 font-mono text-xs text-encre/60">
                      {formatDate(reunion.date, locale, { dateStyle: "long" })}
                    </span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </>
      )}
    </div>
  );
}
