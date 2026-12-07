import type { TypeCompte } from "@prisma/client";

/**
 * Couleur d'accent par univers (cf. Document 03, §3.2) : simple repère
 * d'identification du contexte actif, jamais utilisée pour recolorer
 * l'ensemble d'une page (cf. §3.3, "règle de cohérence").
 */
export const ACCENT_PAR_UNIVERS: Record<
  TypeCompte,
  { dot: string; badgeBg: string; badgeText: string }
> = {
  particulier: {
    dot: "bg-accentPersonnel",
    badgeBg: "bg-accentPersonnel-soft",
    badgeText: "text-accentPersonnel",
  },
  entreprise: {
    dot: "bg-accentEntreprise",
    badgeBg: "bg-accentEntreprise-soft",
    badgeText: "text-accentEntreprise",
  },
  association: {
    dot: "bg-accentAssociation",
    badgeBg: "bg-accentAssociation-soft",
    badgeText: "text-accentAssociation",
  },
};

export const TOUS_LES_TYPES_COMPTE: readonly TypeCompte[] = [
  "particulier",
  "entreprise",
  "association",
];

export type EspaceLie = {
  userId: string;
  tenantId: string;
  raisonSociale: string;
  typeCompte: TypeCompte;
};
