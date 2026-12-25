"use server";

import { redirect } from "next/navigation";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/auth";
import { createSession, createPending2faSession } from "@/lib/session";
import { espacesDeLIdentite } from "@/lib/identite";
import { creationEspaceSchema } from "@/lib/validation/espaces";
import { enregistrerAudit } from "@/lib/audit";
import type { ActionState } from "@/lib/actions/types";

/**
 * Bascule vers un autre espace de la même identité (cf. lib/identite.ts),
 * sans redemander le mot de passe. Un espace protégé par une double
 * authentification non encore passée redemande le code.
 */
async function basculerVers(userId: string, destination: string): Promise<never> {
  const session = await requireSession({ comptable: true });
  if (userId === session.userId) {
    redirect(destination);
  }

  const espaces = await espacesDeLIdentite(session.userId);
  const cible = espaces.find((e) => e.id === userId);
  if (!cible) {
    redirect("/tableau-de-bord");
  }

  if (cible.exigeCode) {
    await createPending2faSession(cible.id);
    redirect("/connexion/verification");
  }

  await prisma.user.update({
    where: { id: cible.id },
    data: { lastLoginAt: new Date() },
  });

  await createSession({ userId: cible.id, tenantId: cible.tenantId, role: cible.role });
  redirect(destination);
}

export async function changerEspace(userId: string): Promise<void> {
  await basculerVers(userId, "/tableau-de-bord");
}

/** Comme changerEspace, mais arrive directement sur une page de l'app. */
export async function ouvrirDansEspace(userId: string, destination: string): Promise<void> {
  // Chemin interne uniquement : jamais d'URL absolue ni "//hote".
  const sur = /^\/[a-z-]+(\/[A-Za-z0-9-]+)*(\?[A-Za-z0-9=&-]*)?$/.test(destination);
  await basculerVers(userId, sur ? destination : "/tableau-de-bord");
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
  const session = await requireSession({ comptable: true });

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
  redirect("/profil-espace?nouveau=1");
}
