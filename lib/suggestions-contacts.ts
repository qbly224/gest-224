import "server-only";
import { prisma } from "@/lib/prisma";

// Même fenêtre que la notification "anniversaires-proches" de la cloche
// centralisée (cf. lib/notifications.ts).
const JOURS_FENETRE_ANNIVERSAIRE = 7;

export type SuggestionsContacts = {
  nbAnniversairesProches: number;
};

function joursAvantAnniversaire(dateAnniversaire: Date, maintenant: Date): number {
  const prochain = new Date(maintenant.getFullYear(), dateAnniversaire.getMonth(), dateAnniversaire.getDate());
  if (prochain < maintenant) prochain.setFullYear(maintenant.getFullYear() + 1);
  return Math.floor((prochain.getTime() - maintenant.getTime()) / (1000 * 60 * 60 * 24));
}

/**
 * Même logique que la notification "anniversaires-proches" de la cloche
 * (cf. lib/notifications.ts) - dupliquée ici à dessein, sur le même
 * principe que les suggestions Véhicules qui existent à la fois dans la
 * cloche et sur le tableau de bord : donner une visibilité sur le
 * tableau de bord lui-même, pas seulement dans la cloche.
 */
export async function calculerSuggestionsContacts(tenantId: string): Promise<SuggestionsContacts> {
  const maintenant = new Date();
  const contacts = await prisma.contactPersonnel.findMany({
    where: { tenantId, dateAnniversaire: { not: null } },
    select: { dateAnniversaire: true },
  });

  const nbAnniversairesProches = contacts.filter(
    (c) => c.dateAnniversaire && joursAvantAnniversaire(c.dateAnniversaire, maintenant) <= JOURS_FENETRE_ANNIVERSAIRE
  ).length;

  return { nbAnniversairesProches };
}
