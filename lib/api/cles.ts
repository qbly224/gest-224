import "server-only";
import { createHash, randomBytes } from "crypto";

const PREFIXE = "unigest_";

export const empreinte = (cle: string) => createHash("sha256").update(cle).digest("hex");

/** 256 bits aléatoires : l'empreinte simple suffit, il n'y a rien à deviner. */
export function nouvelleCle() {
  const cle = PREFIXE + randomBytes(32).toString("base64url");
  return { cle, prefixe: cle.slice(0, PREFIXE.length + 4), cleHash: empreinte(cle) };
}
