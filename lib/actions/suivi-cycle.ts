"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { suiviCycleSchema } from "@/lib/validation/suivi-cycle";
import { chiffrerOptionnel } from "@/lib/crypto-sensible";
import { withToast } from "@/lib/toast";
import type { ActionState } from "@/lib/actions/types";

// Active le module, à la demande explicite de l'utilisateur uniquement -
// jamais appelé ailleurs qu'un bouton dédié sur la page /sante.
export async function activerSanteFeminine(): Promise<void> {
  const session = await requireSession();
  await prisma.tenant.update({
    where: { id: session.tenantId },
    data: { santeFeminineActivee: true },
  });
  revalidatePath("/sante");
  redirect("/sante/feminine");
}

// Masque le module sans supprimer les données déjà enregistrées -
// l'utilisateur garde la main pour les effacer une à une si besoin
// (cf. supprimerSuiviCycle), plutôt qu'une suppression de masse
// irréversible déclenchée en désactivant par erreur.
export async function desactiverSanteFeminine(): Promise<void> {
  const session = await requireSession();
  await prisma.tenant.update({
    where: { id: session.tenantId },
    data: { santeFeminineActivee: false },
  });
  revalidatePath("/sante");
  redirect(withToast("/sante", "Suivi de santé féminine désactivé (vos données existantes sont conservées)."));
}

async function exigerModuleActive(tenantId: string): Promise<boolean> {
  const tenant = await prisma.tenant.findUniqueOrThrow({
    where: { id: tenantId },
    select: { santeFeminineActivee: true },
  });
  return tenant.santeFeminineActivee;
}

function parseSuiviForm(formData: FormData) {
  return suiviCycleSchema.safeParse({
    dateDebut: formData.get("dateDebut"),
    dateFin: formData.get("dateFin") || undefined,
    intensite: formData.get("intensite") || undefined,
    symptomes: formData.get("symptomes") || undefined,
    humeur: formData.get("humeur") || undefined,
    notes: formData.get("notes") || undefined,
  });
}

export async function createSuiviCycle(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const session = await requireSession();
  if (!(await exigerModuleActive(session.tenantId))) {
    return { error: "Le suivi de santé féminine n'est pas activé." };
  }
  const parsed = parseSuiviForm(formData);
  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors };
  }
  const data = parsed.data;

  await prisma.suiviCycle.create({
    data: {
      tenantId: session.tenantId,
      dateDebut: new Date(data.dateDebut),
      dateFin: data.dateFin ? new Date(data.dateFin) : null,
      intensite: data.intensite || null,
      symptomes: chiffrerOptionnel(data.symptomes),
      humeur: chiffrerOptionnel(data.humeur),
      notes: chiffrerOptionnel(data.notes),
    },
  });

  revalidatePath("/sante/feminine");
  redirect(withToast("/sante/feminine", "Suivi enregistré."));
}

export async function updateSuiviCycle(
  suiviId: string,
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const session = await requireSession();
  if (!(await exigerModuleActive(session.tenantId))) {
    return { error: "Le suivi de santé féminine n'est pas activé." };
  }
  const parsed = parseSuiviForm(formData);
  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors };
  }
  const data = parsed.data;

  const existing = await prisma.suiviCycle.findFirst({
    where: { id: suiviId, tenantId: session.tenantId },
  });
  if (!existing) {
    return { error: "Suivi introuvable." };
  }

  await prisma.suiviCycle.update({
    where: { id: suiviId },
    data: {
      dateDebut: new Date(data.dateDebut),
      dateFin: data.dateFin ? new Date(data.dateFin) : null,
      intensite: data.intensite || null,
      symptomes: chiffrerOptionnel(data.symptomes),
      humeur: chiffrerOptionnel(data.humeur),
      notes: chiffrerOptionnel(data.notes),
    },
  });

  revalidatePath("/sante/feminine");
  revalidatePath(`/sante/feminine/${suiviId}`);
  redirect(withToast("/sante/feminine", "Suivi modifié."));
}

export async function supprimerSuiviCycle(suiviId: string): Promise<void> {
  const session = await requireSession();
  const existing = await prisma.suiviCycle.findFirst({
    where: { id: suiviId, tenantId: session.tenantId },
  });
  if (!existing) return;

  await prisma.suiviCycle.delete({ where: { id: suiviId } });

  revalidatePath("/sante/feminine");
  redirect(withToast("/sante/feminine", "Suivi supprimé."));
}
