// Texte d'un PDF, pour la recherche dans le contenu. Les images et les PDF
// scannés n'ont pas de texte : pas de reconnaissance de caractères.
import { extractText, getDocumentProxy } from "unpdf";

const LONGUEUR_MAX = 200_000;

export async function extraireTexte(contenu: Uint8Array, typeMime: string): Promise<string> {
  if (typeMime !== "application/pdf") return "";
  try {
    // Copie : la bibliothèque s'approprie la mémoire qu'on lui donne.
    const pdf = await getDocumentProxy(new Uint8Array(contenu), { verbosity: 0 });
    const { text } = await extractText(pdf, { mergePages: true });
    // PostgreSQL refuse le caractère nul dans un texte.
    return text.replace(/\u0000/g, "").replace(/\s+/g, " ").trim().slice(0, LONGUEUR_MAX);
  } catch {
    return "";
  }
}

/** Le passage autour du mot cherché, pour montrer pourquoi un document sort. */
export function extrait(texte: string | null, recherche: string, marge = 60): string | null {
  if (!texte || !recherche) return null;
  const position = texte.toLocaleLowerCase("fr").indexOf(recherche.toLocaleLowerCase("fr"));
  if (position < 0) return null;
  const debut = Math.max(0, position - marge);
  const fin = Math.min(texte.length, position + recherche.length + marge);
  return `${debut > 0 ? "…" : ""}${texte.slice(debut, fin)}${fin < texte.length ? "…" : ""}`;
}
