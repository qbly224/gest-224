import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { DemandeForm } from "@/components/assistance/formulaires";
import { StatutDemande } from "@/components/assistance/fil";
import { formatDate } from "@/lib/format";
import type { Locale } from "@/i18n/config";

export default async function AssistancePage() {
  const session = await requireSession({ comptable: true });
  const t = await getTranslations("app.assistance");
  const locale = (await getLocale()) as Locale;
  const demandes = await prisma.demandeAssistance.findMany({
    where: { userId: session.userId },
    orderBy: { updatedAt: "desc" },
  });

  return (
    <div className="space-y-10">
      <div>
        <h1 className="font-titre text-2xl text-encre">{t("titre")}</h1>
        <p className="mt-1 max-w-2xl font-sans text-sm text-encre/70">
          {t("description")}{" "}
          <Link href="/aide" className="text-encre underline">{t("voirAide")}</Link>
        </p>
      </div>

      {demandes.length > 0 && (
        <section>
          <h2 className="font-titre text-lg text-encre">{t("mesDemandes")}</h2>
          <ul className="mt-3 divide-y divide-encre/10 border-y border-encre/15">
            {demandes.map((d) => (
              <li key={d.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                <Link href={`/assistance/${d.id}`} className="font-sans text-sm text-encre hover:underline">
                  {d.sujet}
                  {d.reponseNonLue && <span className="ml-2 font-medium text-green-800">{t("nouvelleReponse")}</span>}
                </Link>
                <span className="flex items-center gap-3">
                  <span className="font-mono text-xs text-encre/70">{formatDate(d.updatedAt, locale)}</span>
                  <StatutDemande statut={d.statut} />
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section>
        <h2 className="font-titre text-lg text-encre">{t("nouvelle")}</h2>
        <div className="mt-3">
          <DemandeForm />
        </div>
      </section>
    </div>
  );
}
