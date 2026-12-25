/** Vérification d'une signature, affichée telle quelle dans la documentation (et exécutée par nos tests). */
export const VERIFICATION_SIGNATURE = `import { createHmac, timingSafeEqual } from "node:crypto";

export function signatureValide(corpsBrut, enTete, secret) {
  const { t, v1 } = Object.fromEntries(enTete.split(",").map((x) => x.split("=")));
  if (Math.abs(Date.now() / 1000 - Number(t)) > 300) return false;
  const attendue = createHmac("sha256", secret).update(t + "." + corpsBrut).digest();
  const recue = Buffer.from(v1, "hex");
  return recue.length === attendue.length && timingSafeEqual(recue, attendue);
}`;
