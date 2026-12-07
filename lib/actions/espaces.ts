"use server";

import { redirect } from "next/navigation";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/auth";
import { createSession } from "@/lib/session";
import { creationEspaceSchema } from "@/lib/validation/espaces";
import { enregistrerAudit } from "@/lib/audit";
import type { ActionState } from "@/lib/actions/types";

/**
 * Bascule vers un autre espace de la même identité (même email), sans
 * redemander le mot de passe : la personne est déjà authentifiée dans cette
 * session, changer d'espace n'est pas une nouvelle connexion. On revérifie
 * malgré tout que l'espace cible appartient bien à la même identité et est
 * actif - jamais un identifiant arbitraire fourni par le client.
 */
export async function changerEspace(userId: string): Promise<void> {
  const session = await requireSession();
  if (userId === session.userId) {
    redirect("/tableau-de-bord");
  }

  const [actuel, cible] = await Promise.all([
    prisma.user.findUniqueOrThrow({
      where: { id: session.userId },
      select: { email: true },
    }),
    prisma.user.findUnique({
      where: { id: userId },
      include: { tenant: { select: { actif: true } } },
    }),
  ]);

  if (!cible || !cible.actif || !cible.tenant.actif || cible.email !== actuel.email) {
    redirect("/tableau-de-bord");
  }

  await prisma.user.update({
    where: { id: cible.id },
    data: { lastLoginAt: new Date() },
  });

  await createSession({ userId: cible.id, tenantId: cible.tenantId, role: cible.role });
  redirect("/tableau-de-bord");
}

/**
 * Crée un espace supplémentaire pour l'identité déjà authentifiée (cf.
 * lib/actions/auth.ts, signUp - même logique de rattachement à une identité
 * existante, mais ici sans avoir à ressaisir email/mot de passe puisque la
 * personne est déjà connectée). Le nouvel espace hérite du mot de passe et
 * du statut de double authentification de l'espace actuel.
 */
export async function creerEspaceRapide(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const session = await requireSession();

  const parsed = creationEspaceSchema.safeParse({
    typeCompte: formData.get("typeCompte"),
    raisonSociale: formData.get("raisonSociale"),
    siret: formData.get("siret") || undefined,
    numeroRna: formData.get("numeroRna") || undefined,
    adresseLigne1: formData.get("adresseLigne1") || undefined,
    codePostal: formData.get("codePostal") || undefined,
    ville: formData.get("ville") || undefined,
    pays: formData.get("pays") || "France",
  });
  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors };
  }
  const data = parsed.data;

  const actuel = await prisma.user.findUniqueOrThrow({ where: { id: session.userId } });

  let created;
  try {
    created = await prisma.$transaction(async (tx) => {
      const tenant = await tx.tenant.create({
        data: {
          typeCompte: data.typeCompte,
          raisonSociale: data.raisonSociale,
          plan: "gratuit",
          siret: data.siret || null,
          numeroRna: data.numeroRna || null,
          regimeTva: "franchise",
          adresseLigne1: data.adresseLigne1 || "-",
          codePostal: data.codePostal || "00000",
          ville: data.ville || "-",
          pays: data.pays,
        },
      });

      const user = await tx.user.create({
        data: {
          tenantId: tenant.id,
          email: actuel.email,
          passwordHash: actuel.passwordHash,
          nom: actuel.nom,
          prenom: actuel.prenom,
          role: "owner",
          // Un nouvel espace pour une identité déjà protégée par la double
          // authentification hérite de cette protection (cf. signUp, même
          // raisonnement).
          totpEnabled: actuel.totpEnabled,
          totpSecret: actuel.totpSecret,
          totpBackupCodes: actuel.totpBackupCodes,
        },
      });

      return { tenant, user };
    });
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
      return { fieldErrors: { siret: ["Ce SIRET est déjà enregistré."] } };
    }
    throw err;
  }

  await enregistrerAudit({
    tenantId: created.tenant.id,
    userId: created.user.id,
    action: "espace.cree",
    entite: "tenant",
    entiteId: created.tenant.id,
  });

  await createSession({
    userId: created.user.id,
    tenantId: created.tenant.id,
    role: created.user.role,
  });
  redirect("/tableau-de-bord");
}
