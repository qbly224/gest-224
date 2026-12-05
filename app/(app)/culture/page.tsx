import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export default async function CulturePage() {
  const session = await requireSession();
  const t = await getTranslations("app.culture");

  const oeuvres = await prisma.oeuvreCulturelle.findMany({
    where: { tenantId: session.tenantId },
    orderBy: { updatedAt: "desc" },
  });

  const typeLabel = (type: string) =>
    t(
      `type${type
        .split("_")
        .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
        .join("")}`
    );
  const statutLabel = (statut: string) =>
    t(
      `statut${statut
        .split("_")
        .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
        .join("")}`
    );

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-titre text-2xl text-encre">{t("titre")}</h1>
        <Link
          href="/culture/nouveau"
          className="rounded-sm bg-encre px-4 py-2 font-sans text-sm font-medium text-ivoire hover:bg-encre-light"
        >
          {t("nouveauBouton")}
        </Link>
      </div>

      {oeuvres.length === 0 ? (
        <p className="mt-8 font-sans text-sm text-encre/75">{t("emptyDefault")}</p>
      ) : (
        <ul className="mt-6 divide-y divide-encre/10">
          {oeuvres.map((oeuvre) => (
            <li key={oeuvre.id} className="py-3">
              <Link href={`/culture/${oeuvre.id}`} className="font-sans text-sm text-encre hover:underline">
                {oeuvre.titre}
              </Link>
              <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs text-encre/60">
                <span>{typeLabel(oeuvre.type)}</span>
                {oeuvre.auteur && <span>{oeuvre.auteur}</span>}
                <span>{statutLabel(oeuvre.statut)}</span>
                {oeuvre.note !== null && <span>{"★".repeat(oeuvre.note)}</span>}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
