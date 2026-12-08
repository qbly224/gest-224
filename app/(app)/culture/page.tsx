import Link from "next/link";
import { BookOpen, Film, Tv, Mic, Video, Gamepad2, Music2, Sparkles } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { EmptyState } from "@/components/ui/empty-state";
import type { OeuvreCulturelle, TypeOeuvre } from "@prisma/client";

const ICONES_PAR_TYPE: Record<TypeOeuvre, typeof BookOpen> = {
  livre: BookOpen,
  film: Film,
  serie: Tv,
  podcast: Mic,
  documentaire: Video,
  jeu_video: Gamepad2,
  musique: Music2,
  autre: Sparkles,
};

const GROUPES: { cle: string; types: TypeOeuvre[] }[] = [
  { cle: "groupeLivres", types: ["livre"] },
  { cle: "groupeFilmsSeries", types: ["film", "serie"] },
  { cle: "groupePodcasts", types: ["podcast", "documentaire"] },
  { cle: "groupeJeux", types: ["jeu_video"] },
  { cle: "groupeMusique", types: ["musique"] },
  { cle: "groupeAutre", types: ["autre"] },
];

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

  const parType = new Map<TypeOeuvre, OeuvreCulturelle[]>();
  for (const oeuvre of oeuvres) {
    parType.set(oeuvre.type, [...(parType.get(oeuvre.type) ?? []), oeuvre]);
  }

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
        <EmptyState icon={BookOpen} titre={t("emptyDefault")} description={t("emptyConseil")} />
      ) : (
        <div className="mt-8 space-y-8">
          {GROUPES.map((groupe) => {
            const items = groupe.types.flatMap((type) => parType.get(type) ?? []);
            if (items.length === 0) return null;
            return (
              <div key={groupe.cle}>
                <h2 className="font-titre text-lg text-encre">{t(groupe.cle)}</h2>
                <div className="mt-3 flex gap-3 overflow-x-auto pb-2">
                  {items.map((oeuvre) => {
                    const Icone = ICONES_PAR_TYPE[oeuvre.type];
                    return (
                      <Link
                        key={oeuvre.id}
                        href={`/culture/${oeuvre.id}`}
                        className="flex w-44 shrink-0 flex-col rounded-sm border border-encre/15 bg-surface p-3 shadow-sm hover:border-encre/30"
                      >
                        <div className="flex h-16 w-16 items-center justify-center rounded-sm bg-accentPersonnel-soft text-accentPersonnel">
                          <Icone size={26} strokeWidth={1.5} />
                        </div>
                        <p className="mt-2 truncate font-sans text-sm text-encre" title={oeuvre.titre}>
                          {oeuvre.titre}
                        </p>
                        {oeuvre.auteur && (
                          <p className="truncate font-sans text-xs text-encre/60" title={oeuvre.auteur}>
                            {oeuvre.auteur}
                          </p>
                        )}
                        <div className="mt-1.5 flex items-center justify-between gap-1">
                          <span className="font-sans text-[11px] text-encre/60">
                            {typeLabel(oeuvre.type)}
                          </span>
                          <span
                            className={`rounded-full px-1.5 py-0.5 font-sans text-[10px] ${
                              oeuvre.statut === "termine"
                                ? "bg-accentEntreprise-soft text-accentEntreprise"
                                : oeuvre.statut === "en_cours"
                                  ? "bg-accentPersonnel-soft text-accentPersonnel"
                                  : "bg-encre/10 text-encre/60"
                            }`}
                          >
                            {statutLabel(oeuvre.statut)}
                          </span>
                        </div>
                        {oeuvre.progression && (
                          <p className="mt-1.5 truncate font-mono text-[11px] text-encre/70" title={oeuvre.progression}>
                            {oeuvre.progression}
                          </p>
                        )}
                        {oeuvre.note !== null && (
                          <p className="mt-1 font-sans text-xs text-accentAssociation">
                            {"★".repeat(oeuvre.note)}
                            <span className="text-encre/20">{"★".repeat(5 - oeuvre.note)}</span>
                          </p>
                        )}
                      </Link>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
