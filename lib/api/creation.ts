import "server-only";
import { z } from "zod";
import type { Tenant } from "@prisma/client";
import { CHAMPS_LIGNE, TYPES_DOCUMENT_CREABLES, trouverRessource, type Champ, type NomRessource } from "@/lib/api/catalogue";
import {
  creerArticle,
  creerBrouillon,
  creerClient,
  creerCotisation,
  creerDepense,
  creerDon,
  creerMembre,
  type Creation,
} from "@/lib/metier/creer";
import { articleSchema } from "@/lib/validation/article";
import { clientSchema } from "@/lib/validation/client";
import { cotisationSchema } from "@/lib/validation/cotisation";
import { depenseSchema } from "@/lib/validation/depense";
import { documentBaseSchema } from "@/lib/validation/document";
import { donSchema } from "@/lib/validation/don";
import { membreSchema } from "@/lib/validation/membre";

export type Champs = Record<string, string[]>;
type Corps = Record<string, unknown>;
export type ResultatCreation = { id: string } | { champs: Champs } | { refus: string };

const typeDocumentSchema = z.object({ type: z.enum(TYPES_DOCUMENT_CREABLES) });
const enFrancais = { error: z.locales.fr().localeError };

function champsInconnus(corps: Corps, champs: Champ[], prefixe = ""): Champs {
  const acceptes = new Set(champs.filter((c) => c.creation).map((c) => c.nom));
  return Object.fromEntries(
    Object.keys(corps)
      .filter((nom) => !acceptes.has(nom))
      .map((nom) => [prefixe + nom, ["Champ inconnu ou non modifiable."]])
  );
}

const estObjet = (v: unknown): v is Corps => typeof v === "object" && v !== null && !Array.isArray(v);
/** `null` équivaut à un champ absent. */
const sansNuls = (o: Corps): Corps => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== null));

function erreurs(error: z.ZodError): Champs {
  const champs: Champs = {};
  for (const i of error.issues) (champs[i.path.join(".")] ??= []).push(i.message);
  return champs;
}

/** Crée une ressource avec les règles et les limites des formulaires de l'application. */
export async function creer(
  ressource: NomRessource,
  tenant: Pick<Tenant, "id" | "regimeTva">,
  recu: unknown
): Promise<ResultatCreation> {
  if (!estObjet(recu)) return { champs: { "": ["Le corps de la requête doit être un objet JSON."] } };
  const corps = sansNuls(recu);
  const acteur = { tenantId: tenant.id, userId: null };
  const franchise = tenant.regimeTva === "franchise";

  const inconnus = champsInconnus(corps, trouverRessource(ressource)!.champs);
  if (Array.isArray(corps.lignes)) {
    corps.lignes = corps.lignes.map((l, i) => {
      if (!estObjet(l)) return l;
      Object.assign(inconnus, champsInconnus(l, CHAMPS_LIGNE, `lignes.${i}.`));
      return { ...sansNuls(l), ...(franchise ? { tauxTva: null } : {}) };
    });
  }
  if (Object.keys(inconnus).length > 0) return { champs: inconnus };

  const executer = async <T>(
    schema: z.ZodType<T>,
    valeurs: Corps,
    action: (data: T) => Promise<Creation>
  ): Promise<ResultatCreation> => {
    const lu = schema.safeParse(valeurs, enFrancais);
    if (!lu.success) return { champs: erreurs(lu.error) };
    const resultat = await action(lu.data);
    if (!("echec" in resultat)) return resultat;
    const { fieldErrors, error } = resultat.echec;
    return fieldErrors ? { champs: fieldErrors } : { refus: error ?? "Création refusée." };
  };

  switch (ressource) {
    case "clients":
      return executer(clientSchema, { pays: "France", relanceFrequence: "7", ...corps }, (d) => creerClient(acteur, d));
    case "articles":
      return executer(articleSchema, { ...corps, ...(franchise ? { tauxTva: null } : {}) }, (d) => creerArticle(acteur, d));
    case "depenses":
      return executer(depenseSchema, corps, (d) => creerDepense(acteur, d));
    case "membres":
      return executer(membreSchema, { role: "membre", statut: "actif", ...corps }, (d) => creerMembre(acteur, d));
    case "cotisations":
      return executer(cotisationSchema, corps, (d) => creerCotisation(acteur, d));
    case "dons":
      return executer(donSchema, corps, (d) => creerDon(acteur, d));
    case "documents": {
      const type = typeDocumentSchema.safeParse(corps, enFrancais);
      if (!type.success) return { champs: erreurs(type.error) };
      return executer(documentBaseSchema, corps, (d) => creerBrouillon(acteur, type.data.type, d));
    }
    case "recettes":
      return { refus: "Lecture seule." };
  }
}
