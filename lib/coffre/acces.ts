import "server-only";
import { redirect } from "next/navigation";
import { obtenirSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { peutAcceder } from "@/lib/permissions-shared";
import { coffreDe, type Coffre } from "@/lib/coffre/commun";

/**
 * La session et le coffre de son espace, ou null si elle n'y a pas droit
 * (dans une association : propriétaire et secrétaire seulement).
 */
export async function obtenirCoffre() {
  const session = await obtenirSession();
  if (!session) return null;
  const tenant = await prisma.tenant.findUnique({
    where: { id: session.tenantId },
    select: { typeCompte: true, plan: true, paiementValide: true, raisonSociale: true },
  });
  if (!tenant) return null;
  if (tenant.typeCompte !== "particulier" && !peutAcceder(session.role, "documents")) return null;
  return { ...session, tenant, coffre: coffreDe(tenant.typeCompte) };
}

/** Pour une page ou une action : redirige si l'accès ou le coffre ne convient pas. */
export async function exigerCoffre(attendu?: Coffre) {
  const acces = await obtenirCoffre();
  if (!acces || (attendu && acces.coffre !== attendu)) redirect("/tableau-de-bord");
  return acces;
}

/**
 * La table des documents du coffre. Les deux modèles ont les mêmes colonnes
 * hormis les valeurs de `categorie`, d'où cette conversion de type.
 */
export function depot(coffre: Coffre) {
  return (coffre === "personnel" ? prisma.documentPersonnel : prisma.documentAssociatif) as unknown as typeof prisma.documentAssociatif;
}

/** Colonne qui désigne le document dans les versions et les partages. */
export function cle(coffre: Coffre, documentId: string) {
  return coffre === "personnel" ? { personnelId: documentId } : { associatifId: documentId };
}

export function clesLien(coffre: Coffre, aId: string, bId: string) {
  return coffre === "personnel"
    ? { personnelAId: aId, personnelBId: bId }
    : { associatifAId: aId, associatifBId: bId };
}
