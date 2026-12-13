import { notFound } from "next/navigation";
import Link from "next/link";
import { User } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  CartePersonne,
  CarteAjout,
  libelleAnnees,
  type PersonneArbreLite,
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

function ListePersonnes({
  personnes,
  videLabel,
  ajoutHref,
  ajoutLabel,
}: {
  personnes: PersonneArbreLite[];
  videLabel: string;
  ajoutHref: string;
  ajoutLabel: string;
}) {
  return (
    <div className="flex flex-wrap items-start gap-3">
      {personnes.length === 0 && (
        <p className="py-3 font-sans text-sm text-encre/50">{videLabel}</p>
      )}
      {personnes.map((p) => (
        <CartePersonne key={p.id} personne={p} />
      ))}
      <CarteAjout href={ajoutHref} label={ajoutLabel} />
    </div>
  );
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

  const [pere, mere, unions, enfants, fratrie] = await Promise.all([
    personne.pereId
      ? prisma.personneArbre.findFirst({ where: { id: personne.pereId }, select: SELECTION_LEGERE })
      : Promise.resolve(null),
    personne.mereId
      ? prisma.personneArbre.findFirst({ where: { id: personne.mereId }, select: SELECTION_LEGERE })
      : Promise.resolve(null),
    prisma.unionConjugale.findMany({
      where: { tenantId: session.tenantId, OR: [{ personneAId: id }, { personneBId: id }] },
      select: {
        personneAId: true,
        personneA: { select: SELECTION_LEGERE },
        personneB: { select: SELECTION_LEGERE },
      },
    }),
    prisma.personneArbre.findMany({
      where: { tenantId: session.tenantId, OR: [{ pereId: id }, { mereId: id }] },
      select: SELECTION_LEGERE,
    }),
    personne.pereId || personne.mereId
      ? prisma.personneArbre.findMany({
          where: {
            tenantId: session.tenantId,
            id: { not: id },
            OR: [
              ...(personne.pereId ? [{ pereId: personne.pereId }] : []),
              ...(personne.mereId ? [{ mereId: personne.mereId }] : []),
            ],
          },
          select: SELECTION_LEGERE,
        })
      : Promise.resolve([]),
  ]);

  const conjoints = unions.map((u) => (u.personneAId === id ? u.personneB : u.personneA));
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

      <section className="mt-8">
        <h2 className="font-titre text-base text-encre">{t("sectionParents")}</h2>
        <div className="mt-3 flex flex-wrap gap-3">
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
      </section>

      <section className="mt-8">
        <h2 className="font-titre text-base text-encre">{t("sectionConjoints")}</h2>
        <div className="mt-3">
          <ListePersonnes
            personnes={conjoints}
            videLabel={t("aucunConjoint")}
            ajoutHref={`/arbre-genealogique/nouveau?conjointDe=${personne.id}`}
            ajoutLabel={t("ajouterConjoint")}
          />
        </div>
      </section>

      <section className="mt-8">
        <h2 className="font-titre text-base text-encre">{t("sectionEnfants")}</h2>
        <div className="mt-3">
          <ListePersonnes
            personnes={enfants}
            videLabel={t("aucunEnfant")}
            ajoutHref={`/arbre-genealogique/nouveau?parentId=${personne.id}`}
            ajoutLabel={t("ajouterEnfant")}
          />
        </div>
      </section>

      <section className="mt-8">
        <h2 className="font-titre text-base text-encre">{t("sectionFratrie")}</h2>
        <div className="mt-3">
          <ListePersonnes
            personnes={fratrie}
            videLabel={t("aucuneFratrie")}
            ajoutHref={`/arbre-genealogique/nouveau?siblingDe=${personne.id}`}
            ajoutLabel={t("ajouterFrereSoeur")}
          />
        </div>
      </section>
    </div>
  );
}
