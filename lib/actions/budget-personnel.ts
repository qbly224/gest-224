"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { withToast } from "@/lib/toast";

/**
 * Action du bouton "Valider ce budget" sur une suggestion de
 * lib/comptabilite/agregats-personnels.ts : transforme la moyenne
 * calculée en un montant explicitement choisi par l'utilisateur pour
 * cette catégorie, qui remplacera la moyenne tant qu'il ne le change pas
 * (cliquer à nouveau avec un autre montant le remplace simplement).
 */
export async function validerBudgetCategorie(categorie: string, montant: number): Promise<void> {
  const session = await requireSession();
  if (!Number.isFinite(montant) || montant <= 0) return;

  await prisma.budgetPersonnelLigne.upsert({
    where: { tenantId_categorie: { tenantId: session.tenantId, categorie } },
    create: { tenantId: session.tenantId, categorie, montant },
    update: { montant },
  });

  revalidatePath("/depenses");
  redirect(withToast("/depenses", `Budget "${categorie}" validé.`));
}
