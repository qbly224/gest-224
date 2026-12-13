import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { creerRacineArbre, ajouterParentArbre } from "@/lib/actions/arbre-genealogique";
import { PersonneArbreForm } from "@/components/arbre-genealogique/personne-arbre-form";

export default async function NouvellePersonneArbrePage({
  searchParams,
}: {
  searchParams: Promise<{ enfantId?: string; role?: string }>;
}) {
  const { enfantId, role } = await searchParams;
  const session = await requireSession();
  const t = await getTranslations("app.arbreGenealogique");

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
