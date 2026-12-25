import "server-only";
import { createHash, randomBytes } from "crypto";
import { prisma } from "@/lib/prisma";

export const empreinte = (jeton: string) => createHash("sha256").update(jeton).digest("hex");

export function nouveauJeton(): string {
  return randomBytes(32).toString("base64url");
}

/**
 * Le partage et son document, seulement si le lien est encore valable :
 * ni expiré, ni révoqué, espace actif.
 */
export async function trouverPartage(jeton: string) {
  if (!/^[A-Za-z0-9_-]{43}$/.test(jeton)) return null;
  const partage = await prisma.partageDocument.findUnique({
    where: { jetonHash: empreinte(jeton) },
    include: {
      tenant: { select: { raisonSociale: true, actif: true } },
      personnel: true,
      associatif: true,
    },
  });
  if (!partage || partage.revoqueAt || partage.expireAt < new Date() || !partage.tenant.actif) return null;
  const document = partage.personnel ?? partage.associatif;
  return document ? { partage, document } : null;
}
