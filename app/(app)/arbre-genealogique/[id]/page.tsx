import { notFound } from "next/navigation";
import Link from "next/link";
import { User } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  CartePersonne,
  CarteAjout,
  PersonneAvecConjoints,
  trouverFratrie,
  libelleAnnees,
  type PersonneArbreLite,
  type UnionsParPersonne,
} from "@/components/arbre-genealogique/arbre-noeud";
import type { Prisma } from "@prisma/client";

const SELECTION_LEGERE = {
  id: true,
  prenom: true,
  nom: true,
  estMoi: true,
  dateNaissance: true,
  dateDeces: true,
  photoTypeMime: true,
  pereId: true,
  mereId: true,
} satisfies Prisma.PersonneArbreSelect;

// Trait vertical entre deux rangées de la fiche (parents -> rangée du milieu
// -> enfants) : même esprit que les connecteurs de l'éventail ascendant
// (arbre-noeud.tsx/globals.css), ici un simple segment puisqu'il n'y a
// jamais plus d'une rangée en dessous à relier.
function TraitVertical() {
  return <span aria-hidden className="h-6 w-px bg-encre/20" />;
}

export default async function FichePersonneArbrePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await requireSession();
  const t = await getTranslations("app.arbreGenealogique");

  const personne = await prisma.personneArbre.findFirst({
    where: { id, tenantId: session.tenantId },
    select: { ...SELECTION_LEGERE, sexe: true },
  });
  if (!personne) {
    notFound();
  }

  const [toutesLesPersonnes, pere, mere, unionsLiees, enfants] = await Promise.all([
    prisma.personneArbre.findMany({
      where: { tenantId: session.tenantId },
      select: SELECTION_LEGERE,
    }),
    personne.pereId
      ? prisma.personneArbre.findFirst({ where: { id: personne.pereId }, select: SELECTION_LEGERE })
      : Promise.resolve(null),
    personne.mereId
      ? prisma.personneArbre.findFirst({ where: { id: personne.mereId }, select: SELECTION_LEGERE })
      : Promise.resolve(null),
    prisma.unionConjugale.findMany({
      where: { tenantId: session.tenantId },
      select: { personneAId: true, personneBId: true },
    }),
    prisma.personneArbre.findMany({
      where: { tenantId: session.tenantId, OR: [{ pereId: id }, { mereId: id }] },
      select: SELECTION_LEGERE,
    }),
  ]);

  const map = new Map<string, PersonneArbreLite>(toutesLesPersonnes.map((p) => [p.id, p]));
  const unions: UnionsParPersonne = new Map();
  for (const u of unionsLiees) {
    unions.set(u.personneAId, [...(unions.get(u.personneAId) ?? []), u.personneBId]);
    unions.set(u.personneBId, [...(unions.get(u.personneBId) ?? []), u.personneAId]);
  }

  // Demi-fratrie incluse ici (contrairement à l'éventail ascendant) : un seul
  // parent en commun suffit, la section n'a pas besoin d'un unique stem
  // non-ambigu puisqu'elle est propre à cette personne.
  const fratrieComplete = trouverFratrie(personne, map);
  const fratrieElargie =
    personne.pereId || personne.mereId
      ? toutesLesPersonnes.filter(
          (p) =>
            p.id !== id &&
            !fratrieComplete.some((f) => f.id === p.id) &&
            ((personne.pereId && p.pereId === personne.pereId) ||
              (personne.mereId && p.mereId === personne.mereId))
        )
      : [];
  const fratrie = [...fratrieComplete, ...fratrieElargie];

  const annees = libelleAnnees(personne);

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <span className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full bg-accentPersonnel-soft text-accentPersonnel">
            {personne.photoTypeMime ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={`/api/arbre-genealogique/${personne.id}/photo`}
                alt=""
                className="h-full w-full object-cover"
              />
            ) : (
              <User size={28} strokeWidth={1.75} />
            )}
          </span>
          <div>
            <h1 className="font-titre text-2xl text-encre">
              {personne.prenom} {personne.nom}
            </h1>
            {annees && <p className="font-mono text-sm text-encre/60">{annees}</p>}
          </div>
        </div>
        <Link
          href={`/arbre-genealogique/${personne.id}/modifier`}
          className="rounded-sm border border-encre/30 px-4 py-2 font-sans text-sm text-encre hover:bg-encre/5"
        >
          {t("modifierFiche")}
        </Link>
      </div>

      <div className="mt-8 flex flex-col items-center overflow-x-auto pb-4">
        <p className="self-center font-sans text-xs uppercase tracking-wide text-encre/50">
          {t("sectionParents")}
        </p>
        <div className="mt-2 flex items-end gap-3">
          {pere ? (
            <CartePersonne personne={pere} />
          ) : (
            <CarteAjout
              href={`/arbre-genealogique/nouveau?enfantId=${personne.id}&role=pere`}
              label={t("ajouterPere")}
            />
          )}
          {mere ? (
            <CartePersonne personne={mere} />
          ) : (
            <CarteAjout
              href={`/arbre-genealogique/nouveau?enfantId=${personne.id}&role=mere`}
              label={t("ajouterMere")}
            />
          )}
        </div>

        <TraitVertical />

        <p className="font-sans text-xs uppercase tracking-wide text-encre/50">
          {t("sectionFratrieEtConjoints")}
        </p>
        <div className="mt-2 flex flex-wrap items-end justify-center gap-3">
          {fratrie.map((f) => (
            <PersonneAvecConjoints key={f.id} personne={f} unions={unions} map={map} />
          ))}
          <PersonneAvecConjoints personne={personne} unions={unions} map={map} accentue />
          <CarteAjout
            href={`/arbre-genealogique/nouveau?siblingDe=${personne.id}`}
            label={t("ajouterFrereSoeur")}
            compact
          />
          <CarteAjout
            href={`/arbre-genealogique/nouveau?conjointDe=${personne.id}`}
            label={t("ajouterConjoint")}
            compact
          />
        </div>

        <TraitVertical />
        <p className="font-sans text-xs uppercase tracking-wide text-encre/50">
          {t("sectionEnfants")}
        </p>
        <div className="mt-2 flex flex-wrap items-start justify-center gap-3">
          {enfants.map((e) => (
            <CartePersonne key={e.id} personne={e} />
          ))}
          <CarteAjout
            href={`/arbre-genealogique/nouveau?parentId=${personne.id}`}
            label={t("ajouterEnfant")}
          />
        </div>
      </div>
    </div>
  );
}
