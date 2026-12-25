import "server-only";
import { prisma } from "@/lib/prisma";

/**
 * Les autres espaces d'une même personne.
 *
 * L'email seul ne prouve rien : il n'est pas vérifié à l'inscription. Deux
 * lignes User ne désignent la même personne que si elles partagent aussi le
 * même hash de mot de passe (copié à la création d'un espace, propagé par
 * reinitialiserMotDePasse). Toute lecture ou bascule entre espaces passe par
 * ici.
 */
export async function espacesDeLIdentite(userId: string) {
  const actuel = await prisma.user.findUniqueOrThrow({
    where: { id: userId },
    select: { email: true, passwordHash: true, totpEnabled: true, totpSecret: true },
  });

  const lignes = await prisma.user.findMany({
    where: {
      email: actuel.email,
      passwordHash: actuel.passwordHash,
      actif: true,
      tenant: { actif: true },
    },
    select: {
      id: true,
      tenantId: true,
      role: true,
      totpEnabled: true,
      totpSecret: true,
      tenant: { select: { raisonSociale: true, typeCompte: true } },
    },
    orderBy: { createdAt: "asc" },
  });

  return lignes.map(({ totpEnabled, totpSecret, ...ligne }) => ({
    ...ligne,
    // Un espace protégé par une double authentification que la session
    // actuelle n'a pas passée ne s'ouvre (ni ne se lit) sans le code.
    exigeCode:
      ligne.id !== userId &&
      totpEnabled &&
      !(actuel.totpEnabled && actuel.totpSecret === totpSecret),
  }));
}
