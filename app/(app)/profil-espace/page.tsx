import Link from "next/link";
import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { PROFILS } from "@/lib/profils";
import { choisirProfil } from "@/lib/actions/profil";

// Libellés de la barre latérale qui ne découlent pas directement du chemin.
const CLES_NAV: Record<string, string> = {
  "/bons-commande": "bonsCommande",
  "/bons-livraison": "bonsLivraison",
  "/factures-acompte": "acomptes",
  "/mes-documents": "mesDocuments",
  "/arbre-genealogique": "arbreGenealogique",
};

export default async function ProfilEspacePage({
  searchParams,
}: {
  searchParams: Promise<{ nouveau?: string }>;
}) {
  const session = await requireSession();
  if (session.role !== "owner") {
    redirect("/tableau-de-bord");
  }
  const { nouveau } = await searchParams;
  const tenant = await prisma.tenant.findUniqueOrThrow({
    where: { id: session.tenantId },
    select: { typeCompte: true, profil: true },
  });
  const t = await getTranslations("app.profils");
  const tNav = await getTranslations("shell.nav");

  const libelleModule = (href: string) => {
    if (href === "/depenses" && tenant.typeCompte === "particulier") return tNav("finances");
    return tNav(CLES_NAV[href] ?? href.slice(1));
  };

  return (
    <div className="max-w-3xl">
      <h1 className="font-titre text-2xl text-encre">{t(nouveau ? "bienvenue" : "titre")}</h1>
      <p className="mt-1 font-sans text-sm text-encre/70">{t("intro")}</p>

      <form action={choisirProfil} className="mt-6 space-y-3">
        {PROFILS[tenant.typeCompte].map((profil) => (
          <div
            key={profil.cle}
            className="rounded-sm border border-encre/20 p-4 has-[input[type=radio]:checked]:border-encre has-[input[type=radio]:checked]:bg-encre/5"
          >
            <label className="flex cursor-pointer gap-3">
              <input
                type="radio"
                name="profil"
                value={profil.cle}
                required
                defaultChecked={tenant.profil === profil.cle}
                className="mt-1 accent-encre"
              />
              <span className="font-sans text-sm text-encre">
                <span className="font-medium">{t(`${tenant.typeCompte}.${profil.cle}.nom`)}</span>
                <span className="block text-encre/75">
                  {t(`${tenant.typeCompte}.${profil.cle}.description`)}
                </span>
                {profil.modules && (
                  <span className="mt-1 block text-xs text-encre/70">
                    {t("menu")} {profil.modules.map(libelleModule).join(", ")}
                  </span>
                )}
              </span>
            </label>
            {profil.modeles.length > 0 && (
              <label className="ml-7 mt-2 flex cursor-pointer gap-2 font-sans text-xs text-encre/80">
                <input type="checkbox" name={`modeles-${profil.cle}`} className="accent-encre" />
                <span>
                  {t(`ajouter.${tenant.typeCompte}`)}{" "}
                  {profil.modeles.map((m) => t(`modeles.${m.cle}`)).join(", ")}
                </span>
              </label>
            )}
          </div>
        ))}

        <div className="flex flex-wrap items-center gap-4 pt-3">
          <button
            type="submit"
            className="rounded-sm bg-encre px-4 py-2 font-sans text-sm text-ivoire hover:bg-encre-light"
          >
            {t("valider")}
          </button>
          <Link href="/tableau-de-bord" className="font-sans text-sm text-encre/75 underline">
            {t(nouveau ? "passer" : "annuler")}
          </Link>
        </div>
      </form>
    </div>
  );
}
