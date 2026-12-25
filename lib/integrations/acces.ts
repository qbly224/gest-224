import "server-only";
import { redirect } from "next/navigation";
import { exigerProprietaire } from "@/lib/automatisations/acces";

/** Clés d'API et webhooks : le propriétaire seulement, et jamais pour un espace personnel. */
export async function exigerIntegrations() {
  const session = await exigerProprietaire();
  if (session.typeCompte === "particulier") redirect("/tableau-de-bord");
  return session;
}
