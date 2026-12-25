import "server-only";
import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { getSession, type SessionPayload } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { peutAcceder, type DomaineAcces } from "@/lib/permissions-shared";

const SALT_ROUNDS = 12;

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, SALT_ROUNDS);
}

export async function verifyPassword(
  password: string,
  passwordHash: string
): Promise<boolean> {
  return bcrypt.compare(password, passwordHash);
}

type OptionsAcces = {
  // Ouvre explicitement l'accès au rôle "comptable" (lecture seule). Tout ce
  // qui ne le demande pas lui est fermé : une nouvelle page ou action est
  // donc interdite au comptable tant qu'on n'a pas décidé du contraire.
  comptable?: boolean;
};

/**
 * Session du jeton, revérifiée en base à chaque appel : compte et espace
 * toujours actifs, mot de passe inchangé depuis l'émission du jeton. Le rôle
 * vient de la base et non du jeton, sinon un changement de rôle resterait
 * sans effet tant que la personne navigue (le jeton est prolongé à chaque
 * page, cf. middleware.ts).
 */
async function sessionVerifiee(): Promise<SessionPayload | null> {
  const session = await getSession();
  if (!session) return null;

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: {
      role: true,
      actif: true,
      passwordChangedAt: true,
      tenant: { select: { actif: true } },
    },
  });
  if (!user || !user.actif || !user.tenant.actif) return null;
  if (user.passwordChangedAt && Math.floor(user.passwordChangedAt.getTime() / 1000) > session.emisA) {
    return null;
  }
  return { ...session, role: user.role };
}

/**
 * À utiliser dans les server components/layouts protégés (et dans les
 * server actions) : redirige vers /connexion sans session valide, et vers
 * /comptable quand un comptable ouvre autre chose que ce qui lui est destiné.
 *
 * Ne supprime volontairement pas le cookie ici : cette fonction est aussi
 * appelée depuis des Server Components au rendu d'une page, où Next.js
 * interdit toute écriture de cookie (seules les Server Actions et les
 * Route Handlers le peuvent). Le cookie devenu invalide reste donc présent
 * mais inerte - chaque page continuera à rediriger vers /connexion tant
 * qu'il n'aura pas été remplacé par une nouvelle connexion réussie.
 */
export async function requireSession(options: OptionsAcces = {}): Promise<SessionPayload> {
  const session = await sessionVerifiee();
  if (!session) redirect("/connexion");
  if (session.role === "comptable" && !options.comptable) redirect("/comptable");
  return session;
}

/**
 * Équivalent pour une route d'API : null (à traduire en 401) plutôt qu'une
 * redirection. `domaine` applique les droits par rôle des associations.
 */
export async function obtenirSession(
  options: OptionsAcces & { domaine?: DomaineAcces } = {}
): Promise<SessionPayload | null> {
  const session = await sessionVerifiee();
  if (!session) return null;
  if (session.role === "comptable") return options.comptable ? session : null;
  if (options.domaine && !peutAcceder(session.role, options.domaine)) return null;
  return session;
}
