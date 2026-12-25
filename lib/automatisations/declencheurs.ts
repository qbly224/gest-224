// Ce qu'on peut automatiser dans chaque univers. Sans accès à la base : sert
// au formulaire, à la validation et à l'exécution.
import type { DeclencheurAutomatisation, TypeCompte } from "@prisma/client";
import { decalerJour } from "@/lib/jour";

export type Declencheur = {
  cle: DeclencheurAutomatisation;
  // "avant" : N jours avant la date. "apres" : N jours après.
  sens: "avant" | "apres";
  joursModele: number;
  // Peut aussi écrire aux personnes concernées (membres d'une association).
  peutPrevenir?: boolean;
};

export const DECLENCHEURS: Record<TypeCompte, Declencheur[]> = {
  particulier: [
    { cle: "echeance_tache", sens: "avant", joursModele: 1 },
    { cle: "echeance_objectif", sens: "avant", joursModele: 3 },
    { cle: "assurance_vehicule", sens: "avant", joursModele: 15 },
    { cle: "controle_technique_vehicule", sens: "avant", joursModele: 15 },
    { cle: "depart_voyage", sens: "avant", joursModele: 3 },
    { cle: "document_expire", sens: "avant", joursModele: 30 },
  ],
  entreprise: [
    { cle: "facture_impayee", sens: "apres", joursModele: 7 },
    { cle: "devis_sans_reponse", sens: "apres", joursModele: 7 },
    { cle: "echeance_chantier", sens: "avant", joursModele: 2 },
    { cle: "document_expire", sens: "avant", joursModele: 30 },
  ],
  association: [
    { cle: "reunion_a_venir", sens: "avant", joursModele: 3, peutPrevenir: true },
    { cle: "cotisation_impayee", sens: "apres", joursModele: 30, peutPrevenir: true },
    { cle: "document_expire", sens: "avant", joursModele: 30 },
  ],
};

export function trouverDeclencheur(typeCompte: TypeCompte, cle: string): Declencheur | undefined {
  return DECLENCHEURS[typeCompte].find((d) => d.cle === cle);
}

/** Le jour que doit porter un élément pour que la règle agisse aujourd'hui. */
export function jourCible(aujourdhui: string, jours: number, sens: Declencheur["sens"]): string {
  return decalerJour(aujourdhui, sens === "avant" ? jours : -jours);
}
