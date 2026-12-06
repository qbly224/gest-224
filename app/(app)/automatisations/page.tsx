import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { basculerActifAutomatisation } from "@/lib/actions/automatisations";

export default async function AutomatisationsPage() {
  const session = await requireSession();
  const t = await getTranslations("app.automatisations");

  const automatisations = await prisma.automatisationPersonnelle.findMany({
    where: { tenantId: session.tenantId },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-titre text-2xl text-encre">{t("titre")}</h1>
        <Link
          href="/automatisations/nouveau"
          className="rounded-sm bg-encre px-4 py-2 font-sans text-sm font-medium text-ivoire hover:bg-encre-light"
        >
          {t("nouveauBouton")}
        </Link>
      </div>

      {automatisations.length === 0 ? (
        <p className="mt-8 font-sans text-sm text-encre/75">{t("emptyDefault")}</p>
      ) : (
        <ul className="mt-6 divide-y divide-encre/10">
          {automatisations.map((automatisation) => (
            <li key={automatisation.id} className="flex items-center gap-3 py-4">
              <form action={basculerActifAutomatisation.bind(null, automatisation.id)}>
                <button
                  type="submit"
                  aria-label={t("basculerActif")}
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-sm border ${
                    automatisation.actif
                      ? "border-encre bg-encre text-ivoire"
                      : "border-encre/40"
                  }`}
                >
                  {automatisation.actif && "✓"}
                </button>
              </form>
              <div>
                <Link
                  href={`/automatisations/${automatisation.id}`}
                  className="font-titre text-base text-encre hover:underline"
                >
                  {automatisation.nom}
                </Link>
                <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 font-sans text-xs text-encre/70">
                  <span>{t(`declencheurs.${automatisation.declencheur}`)}</span>
                  <span>{t("joursAvantCourt", { nombre: automatisation.joursAvant })}</span>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
