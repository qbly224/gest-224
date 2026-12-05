import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/format";
import { obtenirLocale } from "@/i18n/request";
import type { SessionPayload } from "@/lib/session";

export async function DashboardParticulier({ session }: { session: SessionPayload }) {
  const locale = await obtenirLocale();
  const t = await getTranslations("app.dashboard");

  const [tenant, tachesAFaire, prochainesTaches, prochainsEvenements] = await Promise.all([
    prisma.tenant.findUniqueOrThrow({ where: { id: session.tenantId } }),
    prisma.tache.count({
      where: { tenantId: session.tenantId, statut: { not: "terminee" } },
    }),
    prisma.tache.findMany({
      where: {
        tenantId: session.tenantId,
        statut: { not: "terminee" },
        echeance: { not: null },
      },
      orderBy: { echeance: "asc" },
      take: 5,
    }),
    prisma.evenementPersonnel.findMany({
      where: { tenantId: session.tenantId, debut: { gte: new Date() } },
      orderBy: { debut: "asc" },
      take: 5,
    }),
  ]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-titre text-2xl text-encre">{t("titre")}</h1>
        <p className="mt-1 font-sans text-sm text-encre/70">{tenant.raisonSociale}</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-sm border border-encre/20 bg-white/40 p-5">
          <p className="font-sans text-sm text-encre/75">{t("tachesEnCours")}</p>
          <p className="mt-1 font-mono text-2xl text-encre">{tachesAFaire}</p>
        </div>

        <div className="rounded-sm border border-encre/20 bg-white/40 p-5">
          <p className="font-sans text-sm text-encre/75">{t("finances")}</p>
          <Link href="/depenses" className="mt-1 inline-block font-sans text-sm text-encre underline">
            {t("voirDepenses")}
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        <div>
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-titre text-lg text-encre">{t("prochainsEvenements")}</h2>
            <Link href="/calendrier" className="font-sans text-sm text-encre underline">
              {t("voirTout")}
            </Link>
          </div>
          {prochainsEvenements.length === 0 ? (
            <p className="mt-3 font-sans text-sm text-encre/75">{t("aucunEvenement")}</p>
          ) : (
            <ul className="mt-3 divide-y divide-encre/10">
              {prochainsEvenements.map((evenement) => (
                <li key={evenement.id} className="py-2">
                  <Link
                    href={`/calendrier/${evenement.id}`}
                    className="font-sans text-sm text-encre hover:underline"
                  >
                    {evenement.titre}
                  </Link>
                  <p className="font-mono text-xs text-encre/70">
                    {formatDate(evenement.debut, locale, { dateStyle: "long", timeStyle: "short" })}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div>
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-titre text-lg text-encre">{t("prochainesEcheances")}</h2>
            <Link href="/taches" className="font-sans text-sm text-encre underline">
              {t("voirTout")}
            </Link>
          </div>
          {prochainesTaches.length === 0 ? (
            <p className="mt-3 font-sans text-sm text-encre/75">{t("aucuneTache")}</p>
          ) : (
            <ul className="mt-3 divide-y divide-encre/10">
              {prochainesTaches.map((tache) => (
                <li key={tache.id} className="py-2">
                  <Link href={`/taches/${tache.id}`} className="font-sans text-sm text-encre hover:underline">
                    {tache.titre}
                  </Link>
                  {tache.echeance && (
                    <p className="font-mono text-xs text-encre/70">
                      {formatDate(tache.echeance, locale, { dateStyle: "long" })}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
