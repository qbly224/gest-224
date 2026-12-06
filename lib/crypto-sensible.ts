import "server-only";
import { createCipheriv, createDecipheriv, randomBytes } from "crypto";

// Chiffrement applicatif des champs libres du module santé féminine (cf.
// lib/validation/suivi-cycle.ts) - en plus du chiffrement au repos déjà
// assuré par Supabase/Postgres, pour que ces champs ne soient jamais
// lisibles en clair même par un accès direct à la base. AES-256-GCM :
// authentifié (un contenu altéré ou déchiffré avec la mauvaise clé lève
// une erreur plutôt que de renvoyer un texte corrompu silencieusement).
const ALGORITHME = "aes-256-gcm";
const TAILLE_IV = 12;
const TAILLE_TAG = 16;

function cle(): Buffer {
  const hex = process.env.SANTE_ENCRYPTION_KEY;
  if (!hex) {
    throw new Error("SANTE_ENCRYPTION_KEY n'est pas définie dans l'environnement.");
  }
  const buf = Buffer.from(hex, "hex");
  if (buf.length !== 32) {
    throw new Error("SANTE_ENCRYPTION_KEY doit faire 32 octets (64 caractères hexadécimaux).");
  }
  return buf;
}

/** Chiffre une chaîne en clair, renvoie un blob base64 (iv + tag + contenu chiffré). */
export function chiffrer(texteClair: string): string {
  const iv = randomBytes(TAILLE_IV);
  const cipher = createCipheriv(ALGORITHME, cle(), iv);
  const chiffre = Buffer.concat([cipher.update(texteClair, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return Buffer.concat([iv, tag, chiffre]).toString("base64");
}

/** Déchiffre un blob produit par chiffrer(). Lève une erreur si la clé ou le contenu ne correspond pas. */
export function dechiffrer(valeur: string): string {
  const data = Buffer.from(valeur, "base64");
  const iv = data.subarray(0, TAILLE_IV);
  const tag = data.subarray(TAILLE_IV, TAILLE_IV + TAILLE_TAG);
  const chiffre = data.subarray(TAILLE_IV + TAILLE_TAG);
  const decipher = createDecipheriv(ALGORITHME, cle(), iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(chiffre), decipher.final()]).toString("utf8");
}

/** Variante null-safe pratique pour les champs optionnels. */
export function chiffrerOptionnel(texteClair: string | null | undefined): string | null {
  if (!texteClair) return null;
  return chiffrer(texteClair);
}

export function dechiffrerOptionnel(valeur: string | null | undefined): string | null {
  if (!valeur) return null;
  return dechiffrer(valeur);
}
