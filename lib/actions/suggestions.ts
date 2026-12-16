"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/auth";

// Masque durablement une carte de suggestion pour ce tenant (bouton de
// fermeture sur SuggestionBanner) - cf. règle "accepter, ignorer ou
// désactiver" du docs/referentiel-excellence-fonctionnelle.md.
export async function masquerSuggestion(cle: string): Promise<void> {
  const session = await requireSession();
  const tenant = await prisma.tenant.findUniqueOrThrow({
    where: { id: session.tenantId },
    select: { suggestionsMasquees: true },
  });

  if (tenant.suggestionsMasquees.includes(cle)) return;

  await prisma.tenant.update({
    where: { id: session.tenantId },
    data: { suggestionsMasquees: { push: cle } },
  });

  revalidatePath("/tableau-de-bord");
  revalidatePath("/sport");
  revalidatePath("/depenses");
}

export async function reactiverSuggestions(): Promise<void> {
  const session = await requireSession();
  await prisma.tenant.update({
    where: { id: session.tenantId },
    data: { suggestionsMasquees: [] },
  });

  revalidatePath("/tableau-de-bord");
  revalidatePath("/sport");
  revalidatePath("/depenses");
}
