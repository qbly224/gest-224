import "server-only";
import { prisma } from "@/lib/prisma";

export type SuggestionsDons = {
  nbDonateursARelancer: number;
  ecartDonsPourcentage: number | null; // vs même période l'an dernier
};

/**
 * Deux signaux calculés sur les dons déjà en base (le champ `donateur` est
 * du texte libre, cf. schema.prisma - on compare donc les noms exacts) :
 * des donateurs ayant donné l'an dernier mais pas encore cette année, et
 * l'écart du montant total collecté par rapport à la même période l'an
 * dernier.
 */
export async function calculerSuggestionsDons(tenantId: string): Promise<SuggestionsDons> {
  const anneeActuelle = new Date().getFullYear();
  const debutAnneeActuelle = new Date(anneeActuelle, 0, 1);
  const debutAnneePrecedente = new Date(anneeActuelle - 1, 0, 1);

  const [donsAnneeActuelle, donsAnneePrecedente] = await Promise.all([
    prisma.don.findMany({
      where: { tenantId, date: { gte: debutAnneeActuelle } },
      select: { donateur: true, montant: true },
    }),
    prisma.don.findMany({
      where: { tenantId, date: { gte: debutAnneePrecedente, lt: debutAnneeActuelle } },
      select: { donateur: true, montant: true },
    }),
  ]);

  const donateursAnneeActuelle = new Set(donsAnneeActuelle.map((d) => d.donateur));
  const donateursAnneePrecedente = new Set(donsAnneePrecedente.map((d) => d.donateur));
  const nbDonateursARelancer = [...donateursAnneePrecedente].filter(
    (donateur) => !donateursAnneeActuelle.has(donateur)
  ).length;

  const totalActuel = donsAnneeActuelle.reduce((somme, d) => somme + Number(d.montant), 0);
  const totalPrecedent = donsAnneePrecedente.reduce((somme, d) => somme + Number(d.montant), 0);
  const ecartDonsPourcentage =
    totalPrecedent > 0 ? Math.round(((totalActuel - totalPrecedent) / totalPrecedent) * 100) : null;

  return { nbDonateursARelancer, ecartDonsPourcentage };
}
