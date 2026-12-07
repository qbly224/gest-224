"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { withToast } from "@/lib/toast";
import type { ActionState } from "@/lib/actions/types";
import type { PrioriteTache } from "@prisma/client";

const PRIORITES: PrioriteTache[] = ["basse", "normale", "haute"];

function urlCalendrier(jour: string): string {
  const mois = jour.slice(0, 7);
  return `/calendrier?mois=${mois}&jour=${jour}`;
}

/**
 * Ajout rapide depuis la grille calendrier (cf. app/(app)/calendrier/page.tsx) :
 * le jour est déjà choisi par le clic sur la cellule, seul le titre (et la
 * priorité pour une tâche) reste à saisir - contrairement à
 * lib/actions/taches.ts, createTache(), qui redirige vers /taches, celle-ci
 * revient sur le calendrier, au même mois/jour.
 */
export async function creerTacheRapideCalendrier(
  jour: string,
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const session = await requireSession();
  const date = /^\d{4}-\d{2}-\d{2}$/.test(jour) ? new Date(jour) : null;
  if (!date) {
    return { error: "Jour invalide." };
  }

  const titre = String(formData.get("titre") ?? "").trim();
  if (!titre) {
    return { fieldErrors: { titre: ["Le titre est requis."] } };
  }
  const prioriteBrute = String(formData.get("priorite") ?? "normale");
  const priorite = PRIORITES.includes(prioriteBrute as PrioriteTache)
    ? (prioriteBrute as PrioriteTache)
    : "normale";

  await prisma.tache.create({
    data: {
      tenantId: session.tenantId,
      titre,
      echeance: date,
      priorite,
      statut: "a_faire",
    },
  });

  revalidatePath("/calendrier");
  redirect(withToast(urlCalendrier(jour), "Tâche ajoutée."));
}

export async function creerEvenementRapideCalendrier(
  jour: string,
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const session = await requireSession();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(jour)) {
    return { error: "Jour invalide." };
  }

  const titre = String(formData.get("titre") ?? "").trim();
  if (!titre) {
    return { fieldErrors: { titre: ["Le titre est requis."] } };
  }
  const heure = String(formData.get("heure") ?? "09:00").trim();
  const heureValide = /^\d{2}:\d{2}$/.test(heure) ? heure : "09:00";
  const lieu = String(formData.get("lieu") ?? "").trim();

  const debut = new Date(`${jour}T${heureValide}`);
  if (Number.isNaN(debut.getTime())) {
    return { error: "Horaire invalide." };
  }

  await prisma.evenementPersonnel.create({
    data: {
      tenantId: session.tenantId,
      titre,
      debut,
      lieu: lieu || null,
    },
  });

  revalidatePath("/calendrier");
  redirect(withToast(urlCalendrier(jour), "Événement ajouté."));
}
