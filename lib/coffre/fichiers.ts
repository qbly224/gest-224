// Contrôle et envoi des fichiers du coffre. Sans accès à la base (testable).
import {
  TYPES_PIECE_JOINTE_AUTORISES,
  TAILLE_PIECE_JOINTE_MAX_OCTETS,
} from "@/lib/depense-pieces-jointes";

const commencePar = (contenu: Uint8Array, octets: number[], depart = 0) =>
  octets.every((octet, i) => contenu[depart + i] === octet);

/** Le contenu correspond-il au format annoncé ? Le navigateur peut mentir. */
export function signatureValide(contenu: Uint8Array, typeMime: string): boolean {
  switch (typeMime) {
    case "application/pdf":
      // "%PDF-" : certains générateurs ajoutent quelques octets avant.
      return Buffer.from(contenu.subarray(0, 1024)).includes("%PDF-");
    case "image/png":
      return commencePar(contenu, [0x89, 0x50, 0x4e, 0x47]);
    case "image/jpeg":
      return commencePar(contenu, [0xff, 0xd8, 0xff]);
    case "image/webp":
      return commencePar(contenu, [0x52, 0x49, 0x46, 0x46]) && commencePar(contenu, [0x57, 0x45, 0x42, 0x50], 8);
    default:
      return false;
  }
}

export type FichierRecu = {
  nomFichier: string;
  typeMime: string;
  tailleOctets: number;
  contenu: Uint8Array<ArrayBuffer>;
};

export async function lireFichier(fichier: unknown): Promise<FichierRecu | { erreur: string }> {
  if (!(fichier instanceof File) || fichier.size === 0) {
    return { erreur: "Choisissez un fichier." };
  }
  if (!TYPES_PIECE_JOINTE_AUTORISES.has(fichier.type)) {
    return { erreur: "Format non supporté (PDF, PNG, JPEG ou WebP uniquement)." };
  }
  if (fichier.size > TAILLE_PIECE_JOINTE_MAX_OCTETS) {
    return { erreur: "Le fichier dépasse la taille maximale de 5 Mo." };
  }
  const contenu = new Uint8Array(await fichier.arrayBuffer());
  if (!signatureValide(contenu, fichier.type)) {
    return { erreur: "Ce fichier n'est pas un PDF ou une image valide." };
  }
  return { nomFichier: fichier.name, typeMime: fichier.type, tailleOctets: fichier.size, contenu };
}

export function entetesFichier(
  fichier: { nomFichier: string; typeMime: string },
  telecharger: boolean
): Record<string, string> {
  // Un en-tête n'accepte pas tous les caractères : nom simplifié, puis le
  // nom exact encodé.
  const simple = fichier.nomFichier.replace(/[^\x20-\x7e]|["\\]/g, "_");
  return {
    "Content-Type": fichier.typeMime,
    "Content-Disposition": `${telecharger ? "attachment" : "inline"}; filename="${simple}"; filename*=UTF-8''${encodeURIComponent(fichier.nomFichier).replace(/['()*]/g, (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`)}`,
    "Cache-Control": "private, no-store",
    "X-Content-Type-Options": "nosniff",
  };
}

export function formatTaille(octets: number): string {
  if (octets < 1024) return `${octets} o`;
  if (octets < 1024 * 1024) return `${Math.round(octets / 1024)} Ko`;
  return `${(octets / (1024 * 1024)).toFixed(1)} Mo`;
}
