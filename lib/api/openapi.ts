// Fichier OpenAPI 3.1, construit depuis le catalogue.
import {
  CHAMPS_LIGNE,
  FILTRE_COMMUN,
  PAR_PAGE,
  PAR_PAGE_MAX,
  RESSOURCES,
  TYPES_DOCUMENT_CREABLES,
  exemple,
  type Champ,
  type Filtre,
  type Ressource,
  type Texte,
} from "./catalogue";
import { SITE_URL } from "../site-url";

const FORMATS = { jour: "date", instant: "date-time" } as const;

export function openapi(langue: 0 | 1) {
  const l = (t: Texte) => t[langue];

  const schemaChamp = (c: Champ, creation: boolean): object => {
    if (c.type === "lignes") {
      return { type: "array", description: l(c.doc), items: schemaObjet(CHAMPS_LIGNE, creation), ...(creation ? { minItems: 1, maxItems: 200 } : {}) };
    }
    const type = c.type === "nombre" ? "number" : c.type === "booleen" ? "boolean" : "string";
    const vide = creation ? c.creation !== "requis" : !c.toujoursRempli;
    const restreint = creation && c.nom === "type" && c.valeurs?.includes("facture_avoir");
    const valeurs = (restreint ? TYPES_DOCUMENT_CREABLES : c.valeurs)?.map((v) => (c.type === "nombre" ? Number(v) : v));
    return {
      type: vide ? [type, "null"] : type,
      ...(c.type === "jour" || c.type === "instant" ? { format: FORMATS[c.type] } : {}),
      ...(valeurs ? { enum: vide ? [...valeurs, null] : valeurs } : {}),
      description: l(c.doc),
    };
  };
  const schemaObjet = (champs: Champ[], creation: boolean) => {
    const retenus = champs.filter((c) => !creation || c.creation);
    return {
      type: "object",
      properties: Object.fromEntries(retenus.map((c) => [c.nom, schemaChamp(c, creation)])),
      required: retenus.filter((c) => !creation || c.creation === "requis").map((c) => c.nom),
      ...(creation ? { additionalProperties: false } : {}),
    };
  };
  const parametre = (f: Filtre) => ({
    name: f.nom,
    in: "query",
    description: l(f.doc),
    schema: { type: "string", ...(f.type === "jour" ? { format: "date" } : {}), ...(f.valeurs ? { enum: f.valeurs } : {}) },
  });
  const json = (schema: object, ex?: unknown) => ({ "application/json": { schema, ...(ex ? { example: ex } : {}) } });
  const ref = (nom: string) => ({ $ref: `#/components/schemas/${nom}` });
  const erreur = (t: Texte) => ({ description: l(t), content: json(ref("erreur")) });
  const erreurs = {
    "401": erreur(["Clé absente, inconnue ou révoquée.", "Missing, unknown or revoked key."]),
    "403": erreur(["Accès ou création refusé.", "Access or creation refused."]),
    "429": erreur(["Trop de requêtes.", "Too many requests."]),
  };

  const chemins = (r: Ressource) => ({
    [`/${r.nom}`]: {
      get: {
        operationId: `lister_${r.nom}`,
        tags: [l(r.titre)],
        summary: langue ? `List: ${l(r.titre).toLowerCase()}` : `Lister : ${l(r.titre).toLowerCase()}`,
        description: l(r.doc),
        parameters: [
          { name: "limite", in: "query", description: l(["Nombre d'éléments par page.", "Items per page."]), schema: { type: "integer", minimum: 1, maximum: PAR_PAGE_MAX, default: PAR_PAGE } },
          { name: "apres", in: "query", description: l(["Valeur « suivant » de la page précédente.", "“suivant” value from the previous page."]), schema: { type: "string" } },
          ...[FILTRE_COMMUN, ...r.filtres].map(parametre),
        ],
        responses: {
          "200": {
            description: "OK",
            content: json(
              {
                type: "object",
                required: ["donnees", "suivant"],
                properties: { donnees: { type: "array", items: ref(r.nom) }, suivant: { type: ["string", "null"] } },
              },
              { donnees: [exemple(r)], suivant: null }
            ),
          },
          "400": erreur(["Paramètres invalides.", "Invalid parameters."]),
          ...erreurs,
        },
      },
      ...(r.creation
        ? {
            post: {
              operationId: `creer_${r.nom}`,
              tags: [l(r.titre)],
              summary: langue ? `Create: ${l(r.titre).toLowerCase()}` : `Créer : ${l(r.titre).toLowerCase()}`,
              requestBody: { required: true, content: json(ref(`${r.nom}_creation`), exemple(r, true)) },
              responses: {
                "201": { description: l(["Créé.", "Created."]), content: json(ref(r.nom)) },
                "400": erreur(["JSON invalide.", "Invalid JSON."]),
                "422": erreur(["Champs invalides.", "Invalid fields."]),
                ...erreurs,
              },
            },
          }
        : {}),
    },
    [`/${r.nom}/{id}`]: {
      get: {
        operationId: `lire_${r.nom}`,
        tags: [l(r.titre)],
        summary: langue ? `Read one: ${l(r.titre).toLowerCase()}` : `Lire un élément : ${l(r.titre).toLowerCase()}`,
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
        responses: {
          "200": { description: "OK", content: json(ref(r.nom), exemple(r)) },
          "404": erreur(["Introuvable.", "Not found."]),
          ...erreurs,
        },
      },
    },
  });

  return {
    openapi: "3.1.0",
    info: { title: "API UniGest", version: "1", description: l(["Lire et créer les données de votre espace UniGest.", "Read and create data in your UniGest space."]) },
    servers: [{ url: `${SITE_URL}/api/v1` }],
    security: [{ cle: [] }],
    paths: {
      "/": {
        get: {
          operationId: "verifier_cle",
          summary: l(["Vérifier la clé et connaître l'espace", "Check the key and identify the space"]),
          responses: { "200": { description: "OK" }, ...erreurs },
        },
      },
      ...Object.assign({}, ...RESSOURCES.map(chemins)),
    },
    components: {
      securitySchemes: { cle: { type: "http", scheme: "bearer" } },
      schemas: {
        ...Object.assign(
          {},
          ...RESSOURCES.map((r) => ({
            [r.nom]: schemaObjet(r.champs, false),
            ...(r.creation ? { [`${r.nom}_creation`]: schemaObjet(r.champs, true) } : {}),
          }))
        ),
        erreur: {
          type: "object",
          required: ["erreur"],
          properties: {
            erreur: {
              type: "object",
              required: ["code", "message"],
              properties: {
                code: { type: "string" },
                message: { type: "string" },
                champs: { type: "object", additionalProperties: { type: "array", items: { type: "string" } } },
              },
            },
          },
        },
      },
    },
  };
}
