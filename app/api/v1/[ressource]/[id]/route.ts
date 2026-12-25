import { lireUn } from "@/lib/api/lecture";
import { erreurApi, repondre, ressourceOuErreur, traiter } from "@/lib/api/serveur";

export async function GET(request: Request, { params }: { params: Promise<{ ressource: string; id: string }> }) {
  const { ressource: nom, id } = await params;
  return traiter(request, async ({ tenant }) => {
    const ressource = ressourceOuErreur(nom, tenant);
    if (ressource instanceof Response) return ressource;
    const objet = await lireUn(ressource.nom, tenant.id, id);
    return objet ? repondre(objet) : erreurApi(404, "introuvable", "Aucun élément avec cet identifiant.");
  });
}
