import "server-only";
import { prisma } from "@/lib/prisma";

// Même seuil que les badges d'échéance affichés sur /vehicules (cf.
// JOURS_ALERTE dans app/(app)/vehicules/page.tsx) : assurance ou contrôle
// technique expirés ou arrivant à échéance dans les 30 jours.
const JOURS_ALERTE_DOCUMENT = 30;
// Un véhicule dont la fiche n'a pas été mise à jour depuis longtemps a de
// bonnes chances d'avoir un kilométrage obsolète, ce qui fausse le suivi.
const MOIS_FICHE_PERIMEE = 6;

export type SuggestionsVehicules = {
  nbVehiculesActionRequise: number;
  nbVehiculesFicheAMettreAJour: number;
};

export async function calculerSuggestionsVehicules(tenantId: string): Promise<SuggestionsVehicules> {
  const maintenant = new Date();
  const seuilDocument = new Date(maintenant);
  seuilDocument.setDate(seuilDocument.getDate() + JOURS_ALERTE_DOCUMENT);
  const seuilFiche = new Date(maintenant);
  seuilFiche.setMonth(seuilFiche.getMonth() - MOIS_FICHE_PERIMEE);

  const [nbVehiculesActionRequise, nbVehiculesFicheAMettreAJour] = await Promise.all([
    prisma.vehiculePersonnel.count({
      where: {
        tenantId,
        OR: [{ dateAssurance: { lt: seuilDocument } }, { dateControleTechnique: { lt: seuilDocument } }],
      },
    }),
    prisma.vehiculePersonnel.count({
      where: { tenantId, updatedAt: { lt: seuilFiche } },
    }),
  ]);

  return { nbVehiculesActionRequise, nbVehiculesFicheAMettreAJour };
}
