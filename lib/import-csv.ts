// Du tableau CSV aux fiches validées (clients, catalogue, membres, contacts).
// Pas d'accès à la base ici : les doublons et les limites de l'offre sont
// traités par lib/actions/import.ts.
import { clientSchema } from "@/lib/validation/client";
import { articleSchema } from "@/lib/validation/article";
import { membreSchema } from "@/lib/validation/membre";
import { contactPersonnelSchema } from "@/lib/validation/contact-personnel";

export const TYPES_IMPORT = ["clients", "articles", "membres", "contacts"] as const;
export type TypeImport = (typeof TYPES_IMPORT)[number];

// Colonnes reconnues : nom du champ, puis les en-têtes acceptés. Le premier
// en-tête sert au fichier modèle.
export const COLONNES: Record<TypeImport, [string, ...string[]][]> = {
  clients: [
    ["type", "Type"],
    ["raisonSociale", "Raison sociale", "Société", "Entreprise", "Company"],
    ["civilite", "Civilité"],
    ["nom", "Nom", "Last name"],
    ["prenom", "Prénom", "First name"],
    ["siret", "SIRET"],
    ["numeroTvaIntracom", "N° TVA intracom.", "TVA intracommunautaire"],
    ["adresseLigne1", "Adresse", "Address"],
    ["adresseLigne2", "Complément"],
    ["codePostal", "Code postal", "CP", "Zip"],
    ["ville", "Ville", "City"],
    ["pays", "Pays", "Country"],
    ["email", "Email", "E-mail", "Courriel"],
    ["telephone", "Téléphone", "Tel", "Phone"],
    ["actif", "Actif"],
  ],
  articles: [
    ["type", "Type"],
    ["reference", "Référence", "Ref"],
    ["designation", "Désignation", "Nom", "Libellé", "Name"],
    ["description", "Description"],
    ["uniteMesure", "Unité", "Unit"],
    ["prixUnitaireHt", "Prix unitaire HT", "Prix HT", "Prix", "Price"],
    ["tauxTva", "Taux TVA", "TVA", "VAT"],
    ["actif", "Actif"],
  ],
  membres: [
    ["civilite", "Civilité"],
    ["prenom", "Prénom", "First name"],
    ["nom", "Nom", "Last name"],
    ["email", "Email", "E-mail", "Courriel"],
    ["telephone", "Téléphone", "Tel", "Phone"],
    ["adresseLigne1", "Adresse", "Address"],
    ["codePostal", "Code postal", "CP", "Zip"],
    ["ville", "Ville", "City"],
    ["dateAdhesion", "Date d'adhésion", "Adhésion"],
  ],
  contacts: [
    ["prenom", "Prénom", "First name"],
    ["nom", "Nom", "Last name"],
    ["relation", "Relation"],
    ["email", "Email", "E-mail", "Courriel"],
    ["telephone", "Téléphone", "Tel", "Phone"],
    ["dateAnniversaire", "Anniversaire", "Date de naissance", "Birthday"],
    ["notes", "Notes"],
  ],
};

export function normaliserTexte(texte: string): string {
  return texte
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

/** "31/12/2025" ou "2025-12-31" -> "2025-12-31" ; "" si vide, null si illisible. */
export function lireDate(valeur: string): string | null {
  if (!valeur) return "";
  const fr = /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/.exec(valeur);
  const iso = /^(\d{4})-(\d{2})-(\d{2})/.exec(valeur);
  const parties = fr ? [fr[3], fr[2], fr[1]] : iso ? [iso[1], iso[2], iso[3]] : null;
  if (!parties) return null;
  const [a, m, j] = parties;
  const date = `${a}-${m.padStart(2, "0")}-${j.padStart(2, "0")}`;
  const controle = new Date(`${date}T00:00:00Z`);
  return !Number.isNaN(controle.getTime()) && controle.toISOString().startsWith(date) ? date : null;
}

/** "1 234,50 €" -> "1234.50". */
function lireNombre(valeur: string): string {
  const net = valeur.replace(/[\s€%]/g, "");
  return net.includes(",") ? net.replace(/\./g, "").replace(",", ".") : net;
}

export type ContexteImport = { regimeTva: "normal" | "franchise"; aujourdhui: string };

export type LigneImport<T = Record<string, unknown>> =
  | { numero: number; donnees: T; erreur?: undefined }
  | { numero: number; donnees?: undefined; erreur: string };

type Resultat = { success: true; data: object } | { success: false; error: { issues: { message: string }[] } };

function preparer(type: TypeImport, v: Record<string, string>, ctx: ContexteImport): Resultat {
  if (type === "clients") {
    const professionnel = v.type ? normaliserTexte(v.type).startsWith("pro") : Boolean(v.raisonSociale);
    return clientSchema.safeParse({
      ...v,
      type: professionnel ? "professionnel" : "particulier",
      pays: v.pays || "France",
      relanceFrequence: "7",
    });
  }
  if (type === "articles") {
    const taux = lireNombre(v.tauxTva ?? "");
    return articleSchema.safeParse({
      ...v,
      type: normaliserTexte(v.type ?? "").startsWith("prod") ? "produit" : "service",
      prixUnitaireHt: lireNombre(v.prixUnitaireHt ?? "") || "0",
      tauxTva: ctx.regimeTva === "franchise" ? null : taux || 20,
    });
  }
  if (type === "membres") {
    const date = lireDate(v.dateAdhesion ?? "");
    return membreSchema.safeParse({
      ...v,
      // Une date illisible doit être refusée, pas remplacée en silence.
      dateAdhesion: date === null ? "" : date || ctx.aujourdhui,
      role: "membre",
      statut: "actif",
    });
  }
  const relation = normaliserTexte(v.relation ?? "");
  const date = lireDate(v.dateAnniversaire ?? "");
  const resultat = contactPersonnelSchema.safeParse({
    ...v,
    relation: ["famille", "ami", "collegue", "connaissance"].find((r) => relation === r) ?? "autre",
    dateAnniversaire: date ?? "",
  });
  if (date === null) {
    return { success: false, error: { issues: [{ message: "Date d'anniversaire illisible (JJ/MM/AAAA)." }] } };
  }
  return resultat;
}

export function analyserImport(type: TypeImport, tableau: string[][], ctx: ContexteImport): LigneImport[] | null {
  const [entetes, ...corps] = tableau;
  if (!entetes) return null;
  const champs = entetes.map((entete) => {
    const cle = normaliserTexte(entete);
    return COLONNES[type].find(([, ...noms]) => noms.some((n) => normaliserTexte(n) === cle))?.[0];
  });
  if (!champs.some(Boolean)) return null;

  return corps.map((cellules, i) => {
    // Une colonne absente vaut "" : les messages de validation restent les nôtres.
    const valeurs: Record<string, string> = Object.fromEntries(COLONNES[type].map(([champ]) => [champ, ""]));
    champs.forEach((champ, j) => {
      const valeur = (cellules[j] ?? "").trim();
      if (champ && valeur) valeurs[champ] = valeur;
    });
    const resultat = preparer(type, valeurs, ctx);
    // Numéro tel qu'affiché dans un tableur : la ligne 1 porte les en-têtes.
    const numero = i + 2;
    return resultat.success
      ? {
          numero,
          donnees: {
            ...(resultat.data as Record<string, unknown>),
            // Un export réimporté ne doit pas réactiver les fiches inactives.
            ...(normaliserTexte(valeurs.actif ?? "") === "non" ? { actif: false } : {}),
          },
        }
      : { numero, erreur: resultat.error.issues.map((e) => e.message).join(" ") };
  });
}

/** Clé de détection des doublons, pour une fiche du fichier ou de la base. */
export function cleDoublon(type: TypeImport, f: Record<string, unknown>): string {
  const t = (v: unknown) => normaliserTexte(String(v ?? ""));
  const email = String(f.email ?? "").trim().toLowerCase();
  if (type === "articles") return t(f.designation);
  if (email && type !== "contacts") return email;
  if (type === "clients") return `${t(f.raisonSociale) || t(f.prenom) + t(f.nom)}|${t(f.codePostal)}`;
  return `${t(f.prenom)}|${t(f.nom)}`;
}
