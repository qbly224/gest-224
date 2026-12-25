// Ce qui distingue les deux coffres. Utilisable côté navigateur.
import type { TypeCompte } from "@prisma/client";

// "personnel" : DocumentPersonnel. "organisation" : DocumentAssociatif
// (associations et entreprises).
export type Coffre = "personnel" | "organisation";

export const coffreDe = (typeCompte: TypeCompte): Coffre =>
  typeCompte === "particulier" ? "personnel" : "organisation";

export const CHEMIN: Record<Coffre, string> = { personnel: "/mes-documents", organisation: "/documents" };

export const API: Record<Coffre, string> = {
  personnel: "/api/documents-personnels",
  organisation: "/api/documents-association",
};

export const CATEGORIES: Record<TypeCompte, readonly string[]> = {
  particulier: ["identite", "sante", "finance", "logement", "vehicule", "autre"],
  association: ["statuts", "reglement_interieur", "proces_verbal", "rapport_activite", "administratif", "assurance", "contrat", "autre"],
  entreprise: ["contrat", "assurance", "attestation", "administratif", "statuts", "autre"],
};

export const DUREES_PARTAGE_JOURS = [1, 7, 30] as const;
export const VERSIONS_CONSERVEES = 10;

/** Jours entre aujourd'hui et l'expiration (négatif : déjà expiré). */
export function joursAvantExpiration(expiration: Date, aujourdhui: string): number {
  return Math.round(
    (Date.parse(`${expiration.toISOString().slice(0, 10)}T00:00:00Z`) - Date.parse(`${aujourdhui}T00:00:00Z`)) / 86_400_000
  );
}
