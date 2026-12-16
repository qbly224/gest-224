import "server-only";
import { prisma } from "@/lib/prisma";

// Nombre d'éléments actionnables affichés par suggestion (avec bouton de
// relance) - le compte total, lui, reste exact et n'est pas plafonné.
const MAX_ACTIONNABLES = 4;

export type MembreActionnable = { id: string; nom: string; email: string | null };

export type SuggestionsAssociation = {
  nbMembresNonRenouveles: number;
  membresActionnables: MembreActionnable[];
  ecartCotisationsPourcentage: number | null; // vs même période l'an dernier
};

/**
 * Deux signaux calculés sur les données déjà en base : des membres actifs
 * sans aucune cotisation enregistrée pour l'année en cours (`periode` est un
 * champ libre, cf. schema.prisma - on cherche juste l'année courante comme
 * sous-chaîne, ce qui couvre "2026" comme "2026-2027"), et l'écart de
 * cotisations collectées par rapport à la même période l'an dernier. En
 * plus du compte total, une liste plafonnée de membres actionnables (avec
 * email connu) permet un bouton "Envoyer la relance" par membre (cf.
 * lib/actions/relances-suggestions.ts).
 */
export async function calculerSuggestionsAssociation(tenantId: string): Promise<SuggestionsAssociation> {
  const anneeActuelle = String(new Date().getFullYear());
  const anneePrecedente = String(new Date().getFullYear() - 1);

  const [membres, cotisationsAnneeActuelle, cotisationsAnneePrecedente] = await Promise.all([
    prisma.membre.findMany({
      where: { tenantId, actif: true },
      select: {
        id: true,
        civilite: true,
        prenom: true,
        nom: true,
        email: true,
        cotisations: { select: { periode: true } },
      },
    }),
    prisma.cotisation.aggregate({
      where: { tenantId, periode: { contains: anneeActuelle }, datePaiement: { not: null } },
      _sum: { montant: true },
    }),
    prisma.cotisation.aggregate({
      where: { tenantId, periode: { contains: anneePrecedente }, datePaiement: { not: null } },
      _sum: { montant: true },
    }),
  ]);

  // Rien à suggérer tant qu'aucune cotisation n'a jamais été enregistrée :
  // sinon tous les membres ressortiraient "non renouvelés" dès la création
  // de l'association, ce qui n'a pas de sens.
  const aDejaDesCotisations = membres.some((m) => m.cotisations.length > 0);
  const membresNonRenouveles = aDejaDesCotisations
    ? membres.filter((m) => !m.cotisations.some((c) => c.periode.includes(anneeActuelle)))
    : [];

  const totalActuel = Number(cotisationsAnneeActuelle._sum.montant ?? 0);
  const totalPrecedent = Number(cotisationsAnneePrecedente._sum.montant ?? 0);
  const ecartCotisationsPourcentage =
    totalPrecedent > 0 ? Math.round(((totalActuel - totalPrecedent) / totalPrecedent) * 100) : null;

  return {
    nbMembresNonRenouveles: membresNonRenouveles.length,
    membresActionnables: membresNonRenouveles.slice(0, MAX_ACTIONNABLES).map((m) => ({
      id: m.id,
      nom: [m.civilite, m.prenom, m.nom].filter(Boolean).join(" "),
      email: m.email,
    })),
    ecartCotisationsPourcentage,
  };
}
