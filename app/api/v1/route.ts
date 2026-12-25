import { RESSOURCES } from "@/lib/api/catalogue";
import { repondre, traiter } from "@/lib/api/serveur";

/** À quel espace la clé donne accès : de quoi vérifier une connexion. */
export async function GET(request: Request) {
  return traiter(request, async ({ cle, tenant }) =>
    repondre({
      espace: { nom: tenant.raisonSociale, type: tenant.typeCompte },
      cle: { nom: cle.nom, droits: cle.ecriture ? ["lecture", "ecriture"] : ["lecture"] },
      ressources: RESSOURCES.filter((r) => r.univers.includes(tenant.typeCompte)).map((r) => r.nom),
    })
  );
}
