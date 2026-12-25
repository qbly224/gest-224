import { FILTRE_COMMUN, PAR_PAGE, PAR_PAGE_MAX, type Ressource } from "@/lib/api/catalogue";
import { creer } from "@/lib/api/creation";
import { lirePage, lireUn } from "@/lib/api/lecture";
import { erreurApi, repondre, ressourceOuErreur, traiter } from "@/lib/api/serveur";
import { estUnJour } from "@/lib/validation/date";

const TAILLE_MAX = 500_000;
type Params = { params: Promise<{ ressource: string }> };

function lireParametres(ressource: Ressource, recus: URLSearchParams) {
  const champs: Record<string, string[]> = {};
  const where: Record<string, unknown> = {};
  let limite = PAR_PAGE;
  let apres: string | undefined;

  for (const [nom, valeur] of recus) {
    const filtre = [FILTRE_COMMUN, ...ressource.filtres].find((f) => f.nom === nom);
    if (nom === "limite") {
      limite = Number(valeur);
      if (!Number.isInteger(limite) || limite < 1 || limite > PAR_PAGE_MAX) {
        champs.limite = [`Nombre entier de 1 à ${PAR_PAGE_MAX} attendu.`];
      }
    } else if (nom === "apres") {
      apres = valeur;
    } else if (!filtre) {
      champs[nom] = ["Paramètre inconnu."];
    } else if (filtre === FILTRE_COMMUN) {
      if (estUnJour(valeur)) where.createdAt = { gte: new Date(valeur) };
      else champs[nom] = ["Date attendue au format AAAA-MM-JJ."];
    } else if (filtre.valeurs && !filtre.valeurs.includes(valeur)) {
      champs[nom] = [`Valeurs possibles : ${filtre.valeurs.join(", ")}.`];
    } else {
      where[nom] = valeur;
    }
  }
  return { champs, where, limite, apres };
}

export async function GET(request: Request, { params }: Params) {
  const { ressource: nom } = await params;
  return traiter(request, async ({ tenant }) => {
    const ressource = ressourceOuErreur(nom, tenant);
    if (ressource instanceof Response) return ressource;

    const { champs, where, limite, apres } = lireParametres(ressource, new URL(request.url).searchParams);
    if (apres !== undefined && !(await lireUn(ressource.nom, tenant.id, apres))) {
      champs.apres = ["Identifiant inconnu : reprenez la valeur « suivant » de la page précédente."];
    }
    if (Object.keys(champs).length > 0) {
      return erreurApi(400, "parametres_invalides", "Paramètres invalides.", { champs });
    }
    return repondre(await lirePage(ressource.nom, tenant.id, { where, limite, apres }));
  });
}

export async function POST(request: Request, { params }: Params) {
  const { ressource: nom } = await params;
  return traiter(request, async ({ cle, tenant }) => {
    const ressource = ressourceOuErreur(nom, tenant);
    if (ressource instanceof Response) return ressource;
    if (!ressource.creation) {
      return erreurApi(405, "lecture_seule", "Cette ressource est en lecture seule.", { enTetes: { Allow: "GET" } });
    }
    if (!cle.ecriture) {
      return erreurApi(403, "droit_insuffisant", "Cette clé ne permet que la lecture.");
    }

    const trop = () => erreurApi(413, "corps_trop_gros", "Le corps de la requête est trop volumineux.");
    if (Number(request.headers.get("content-length") ?? 0) > TAILLE_MAX) return trop();
    const texte = await request.text();
    if (texte.length > TAILLE_MAX) return trop();
    let corps: unknown;
    try {
      corps = JSON.parse(texte);
    } catch {
      return erreurApi(400, "json_invalide", "Le corps de la requête n'est pas du JSON valide.");
    }

    const resultat = await creer(ressource.nom, tenant, corps);
    if ("champs" in resultat) {
      return erreurApi(422, "donnees_invalides", "Certains champs sont invalides.", { champs: resultat.champs });
    }
    if ("refus" in resultat) return erreurApi(403, "creation_refusee", resultat.refus);
    return repondre(await lireUn(ressource.nom, tenant.id, resultat.id), 201, {
      Location: `/api/v1/${ressource.nom}/${resultat.id}`,
    });
  });
}
