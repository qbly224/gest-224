import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
import { requirePlatformAdmin } from "@/lib/auth-admin";
import { prisma } from "@/lib/prisma";
import { StatutDemande } from "@/components/assistance/fil";
import { formatDate } from "@/lib/format";
import type { Locale } from "@/i18n/config";

export default async function AdminAssistancePage() {
  await requirePlatformAdmin();
  const t = await getTranslations("app.assistance");
  const locale = (await getLocale()) as Locale;
  const demandes = await prisma.demandeAssistance.findMany({
    // Ordre de l'énumération : à traiter, puis répondues, puis résolues.
    orderBy: [{ statut: "asc" }, { updatedAt: "desc" }],
    include: { tenant: { select: { raisonSociale: true } }, user: { select: { prenom: true, nom: true } } },
    take: 200,
  });

  return (
    <div>
      <Link href="/admin" className="font-sans text-xs text-encre underline">{t("retourAdmin")}</Link>
      <h1 className="mt-2 font-titre text-2xl text-encre">{t("adminTitre")}</h1>
      <p className="mt-1 max-w-2xl font-sans text-sm text-encre/70">{t("adminDescription")}</p>
      {demandes.length === 0 ? (
        <p className="mt-8 font-sans text-sm text-encre/75">{t("adminVide")}</p>
      ) : (
        <ul className="mt-6 divide-y divide-encre/10 border-y border-encre/15">
          {demandes.map((d) => (
            <li key={d.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
              <div>
                <Link href={`/admin/assistance/${d.id}`} className="font-sans text-sm text-encre hover:underline">
                  {d.sujet}
                </Link>
                <p className="font-sans text-xs text-encre/70">
                  {t(`categories.${d.categorie}` as never)} · {d.user.prenom} {d.user.nom} · {d.tenant.raisonSociale}
                </p>
              </div>
              <span className="flex items-center gap-3">
                <span className="font-mono text-xs text-encre/70">{formatDate(d.updatedAt, locale)}</span>
                <StatutDemande statut={d.statut} />
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
