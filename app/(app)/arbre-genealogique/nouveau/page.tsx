import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  creerRacineArbre,
  ajouterParentArbre,
  ajouterConjoint,
  ajouterEnfant,
  ajouterFrereOuSoeur,
} from "@/lib/actions/arbre-genealogique";
import { PersonneArbreForm } from "@/components/arbre-genealogique/personne-arbre-form";

export default async function NouvellePersonneArbrePage({
  searchParams,
}: {
  searchParams: Promise<{
    enfantId?: string;
    role?: string;
    conjointDe?: string;
    parentId?: string;
    siblingDe?: string;
  }>;
}) {
  const { enfantId, role, conjointDe, parentId, siblingDe } = await searchParams;
  const session = await requireSession();
  const t = await getTranslations("app.arbreGenealogique");

  if (conjointDe) {
    const personne = await prisma.personneArbre.findFirst({
      where: { id: conjointDe, tenantId: session.tenantId },
      select: { id: true, prenom: true },
    });
    if (!personne) notFound();

    return (
      <div>
        <h1 className="font-titre text-2xl text-encre">
          {t("ajouterConjointTitre", { prenom: personne.prenom })}
        </h1>
        <PersonneArbreForm
          action={ajouterConjoint.bind(null, personne.id)}
          libelleSoumission={t("enregistrer")}
        />
      </div>
    );
  }

  if (parentId) {
    const personne = await prisma.personneArbre.findFirst({
      where: { id: parentId, tenantId: session.tenantId },
      select: { id: true, prenom: true },
    });
    if (!personne) notFound();

    const unions = await prisma.unionConjugale.findMany({
      where: { tenantId: session.tenantId, OR: [{ personneAId: parentId }, { personneBId: parentId }] },
      select: {
        personneAId: true,
        personneA: { select: { id: true, prenom: true, nom: true } },
        personneB: { select: { id: true, prenom: true, nom: true } },
      },
    });
    const conjoints = unions.map((u) => (u.personneAId === parentId ? u.personneB : u.personneA));

    return (
      <div>
        <h1 className="font-titre text-2xl text-encre">
          {t("ajouterEnfantTitre", { prenom: personne.prenom })}
        </h1>
        <PersonneArbreForm
          action={ajouterEnfant.bind(null, personne.id)}
          libelleSoumission={t("enregistrer")}
          conjointsDisponibles={conjoints.map((c) => ({
            id: c.id,
            label: `${c.prenom} ${c.nom}`.trim(),
          }))}
        />
      </div>
    );
  }

  if (siblingDe) {
    const personne = await prisma.personneArbre.findFirst({
      where: { id: siblingDe, tenantId: session.tenantId },
      select: { id: true, prenom: true },
    });
    if (!personne) notFound();

    return (
      <div>
        <h1 className="font-titre text-2xl text-encre">
          {t("ajouterFrereSoeurTitre", { prenom: personne.prenom })}
        </h1>
        <PersonneArbreForm
          action={ajouterFrereOuSoeur.bind(null, personne.id)}
          libelleSoumission={t("enregistrer")}
        />
      </div>
    );
  }

  if (!enfantId) {
    return (
      <div>
        <h1 className="font-titre text-2xl text-encre">{t("creerMaFicheTitre")}</h1>
        <PersonneArbreForm action={creerRacineArbre} libelleSoumission={t("enregistrer")} />
      </div>
    );
  }

  const roleValide = role === "pere" || role === "mere" ? role : null;
  if (!roleValide) {
    notFound();
  }

  const enfant = await prisma.personneArbre.findFirst({
    where: { id: enfantId, tenantId: session.tenantId },
    select: { id: true, prenom: true },
  });
  if (!enfant) {
    notFound();
  }

  return (
    <div>
      <h1 className="font-titre text-2xl text-encre">
        {t(roleValide === "pere" ? "ajouterPereTitre" : "ajouterMereTitre", {
          prenom: enfant.prenom,
        })}
      </h1>
      <PersonneArbreForm
        action={ajouterParentArbre.bind(null, enfant.id, roleValide)}
        libelleSoumission={t("enregistrer")}
      />
    </div>
  );
}
