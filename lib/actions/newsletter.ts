"use server";

import { prisma } from "@/lib/prisma";
import { newsletterSchema } from "@/lib/validation/newsletter";
import type { ActionState } from "@/lib/actions/types";

/**
 * Inscription newsletter depuis le pied de page public - aucun envoi n'est
 * déclenché ici (pas d'automatisation d'emailing en place), seule l'adresse
 * est enregistrée. Un email déjà inscrit ne renvoie pas d'erreur : du point
 * de vue du visiteur, le résultat est le même (il est bien dans la liste).
 */
export async function inscrireNewsletter(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const parsed = newsletterSchema.safeParse({ email: formData.get("email") });
  if (!parsed.success) {
    return { error: "Adresse email invalide." };
  }

  await prisma.abonneNewsletter.upsert({
    where: { email: parsed.data.email },
    create: { email: parsed.data.email },
    update: {},
  });

  return { success: true };
}
