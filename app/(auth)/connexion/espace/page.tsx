import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { getPendingEspaceSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { choisirEspaceConnexion } from "@/lib/actions/auth";

export default async function ChoisirEspacePage() {
  const pending = await getPendingEspaceSession();
  if (!pending) {
    redirect("/connexion");
  }

  const t = await getTranslations("auth.choixEspace");
  const tTypes = await getTranslations("auth.inscription");

  const utilisateurs = await prisma.user.findMany({
    where: { id: { in: pending.userIds }, actif: true },
    include: { tenant: { select: { raisonSociale: true, typeCompte: true } } },
    orderBy: { createdAt: "asc" },
  });

  const libellesType: Record<string, string> = {
    entreprise: tTypes("typeCompteEntreprise"),
    association: tTypes("typeCompteAssociation"),
    particulier: tTypes("typeCompteParticulier"),
  };

  return (
    <>
      <h1 className="font-titre text-3xl text-encre">{t("titre")}</h1>
      <p className="mt-2 font-sans text-sm text-encre/70">{t("sousTitre")}</p>

      <ul className="mt-8 space-y-3">
        {utilisateurs.map((utilisateur) => (
          <li key={utilisateur.id}>
            <form action={choisirEspaceConnexion.bind(null, utilisateur.id)}>
              <button
                type="submit"
                className="flex w-full items-center justify-between rounded-sm border border-encre/15 bg-ivoire px-4 py-3 text-left font-sans hover:border-encre/40 hover:bg-encre/5"
              >
                <span className="text-sm font-medium text-encre">
                  {utilisateur.tenant.raisonSociale}
                </span>
                <span className="font-mono text-xs text-encre/60">
                  {libellesType[utilisateur.tenant.typeCompte] ?? utilisateur.tenant.typeCompte}
                </span>
              </button>
            </form>
          </li>
        ))}
      </ul>
    </>
  );
}
