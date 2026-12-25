import type { RoleUtilisateur, TypeCompte } from "@prisma/client";
import { peutAcceder } from "../permissions-shared";
import { normaliser, ressemble } from "../recherche-fonctions";
import { ARTICLES, type Article } from "./articles";

/** Les articles utiles à cette personne : inutile d'expliquer un écran qui lui est fermé. */
export function articlesPour(typeCompte: TypeCompte, role: RoleUtilisateur): Article[] {
  return ARTICLES.filter((a) => {
    if (!a.univers.includes(typeCompte)) return false;
    if (role === "comptable") return a.comptable === true;
    if (a.proprietaire && role !== "owner") return false;
    // Les domaines ne limitent que les rôles d'une association.
    return !a.domaine || peutAcceder(role, a.domaine);
  });
}

export function articlesDeLEcran(articles: Article[], ecran: string): Article[] {
  return articles.filter((a) => a.ecrans.some((e) => ecran === e || ecran.startsWith(`${e}/`)));
}

export function chercherArticles(articles: Article[], requete: string, langue: "fr" | "en"): Article[] {
  const mots = normaliser(requete);
  if (mots.length === 0) return [];
  return articles
    .map((article) => {
      const texte = article[langue];
      const titre = normaliser(texte.titre);
      const cles = normaliser(article.motsCles);
      const corps = normaliser([...texte.etapes, texte.note ?? ""].join(" ").replace(/\[\[.*?\]\]/g, " "));
      const score = mots.reduce((total, mot) => {
        if (titre.some((m) => ressemble(mot, m))) return total + 3;
        if (cles.some((m) => ressemble(mot, m))) return total + 2;
        return total + (corps.some((m) => ressemble(mot, m)) ? 1 : 0);
      }, 0);
      return { article, score };
    })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((r) => r.article);
}
