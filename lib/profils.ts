// Profils d'usage : quels modules mettre en avant, et quels modèles proposer.
// Un profil ne retire jamais un droit ni un module : ce qui n'est pas mis en
// avant reste accessible sous "Plus de modules" (cf. sidebar-nav.tsx).
import type { TypeCompte } from "@prisma/client";

export type Modele = {
  // Clé du libellé sous app.profils.modeles.
  cle: string;
  // Entreprise : article de catalogue.
  nature?: "produit" | "service";
  unite?: "heure" | "jour" | "forfait" | "unite";
  // Association : ligne de budget.
  sens?: "recette" | "depense";
};

export type Profil = {
  cle: string;
  // null : tout afficher.
  modules: string[] | null;
  modeles: Modele[];
};

// Visibles quel que soit le profil.
const TOUJOURS = ["/aujourdhui", "/tableau-de-bord", "/entreprise", "/abonnement"];

const COMPLET: Profil = { cle: "complet", modules: null, modeles: [] };

export const PROFILS: Record<TypeCompte, Profil[]> = {
  entreprise: [
    {
      cle: "independant",
      modules: ["/devis", "/factures", "/avoirs", "/clients", "/catalogue", "/depenses", "/rapport"],
      modeles: [
        { cle: "prestationHeure", nature: "service", unite: "heure" },
        { cle: "forfaitJour", nature: "service", unite: "jour" },
        { cle: "deplacement", nature: "service", unite: "forfait" },
      ],
    },
    {
      cle: "artisan",
      modules: [
        "/chantiers", "/devis", "/factures", "/factures-acompte", "/avoirs",
        "/clients", "/catalogue", "/depenses", "/rapport",
      ],
      modeles: [
        { cle: "mainOeuvre", nature: "service", unite: "heure" },
        { cle: "deplacement", nature: "service", unite: "forfait" },
        { cle: "fournitures", nature: "produit", unite: "unite" },
      ],
    },
    {
      cle: "commerce",
      modules: [
        "/devis", "/bons-commande", "/bons-livraison", "/factures", "/avoirs",
        "/clients", "/catalogue", "/depenses", "/rapport",
      ],
      modeles: [
        { cle: "articleVente", nature: "produit", unite: "unite" },
        { cle: "livraison", nature: "service", unite: "forfait" },
      ],
    },
    COMPLET,
  ],
  association: [
    {
      cle: "petite",
      modules: ["/membres", "/cotisations", "/reunions", "/annonces", "/documents", "/depenses"],
      modeles: [
        { cle: "cotisations", sens: "recette" },
        { cle: "assurance", sens: "depense" },
        { cle: "fournituresAsso", sens: "depense" },
      ],
    },
    {
      cle: "club",
      modules: [
        "/membres", "/cotisations", "/reunions", "/annonces", "/documents",
        "/depenses", "/budget", "/rapport", "/equipe",
      ],
      modeles: [
        { cle: "cotisations", sens: "recette" },
        { cle: "subventions", sens: "recette" },
        { cle: "salle", sens: "depense" },
        { cle: "assurance", sens: "depense" },
        { cle: "materiel", sens: "depense" },
      ],
    },
    {
      cle: "solidarite",
      modules: [
        "/membres", "/dons", "/reunions", "/annonces", "/documents",
        "/depenses", "/budget", "/rapport", "/equipe",
      ],
      modeles: [
        { cle: "dons", sens: "recette" },
        { cle: "subventions", sens: "recette" },
        { cle: "actions", sens: "depense" },
        { cle: "assurance", sens: "depense" },
      ],
    },
    COMPLET,
  ],
  particulier: [
    {
      cle: "essentiel",
      modules: ["/calendrier", "/taches", "/notes", "/depenses", "/mes-documents", "/contacts"],
      modeles: [{ cle: "papiers" }, { cle: "anniversaires" }],
    },
    {
      cle: "famille",
      modules: [
        "/calendrier", "/taches", "/notes", "/depenses", "/mes-documents", "/contacts",
        "/logements", "/vehicules", "/sante", "/voyages", "/achats", "/automatisations",
        "/jardinage", "/arbre-genealogique",
      ],
      modeles: [{ cle: "assuranceHabitation" }, { cle: "vehiculesEcheances" }, { cle: "rendezVousSante" }],
    },
    {
      cle: "actif",
      modules: [
        "/calendrier", "/taches", "/notes", "/objectifs", "/depenses", "/mes-documents",
        "/carriere", "/sport", "/culture",
      ],
      modeles: [{ cle: "cv" }, { cle: "objectifMois" }, { cle: "budgetMois" }],
    },
    COMPLET,
  ],
};

export function trouverProfil(typeCompte: TypeCompte, cle: string | null | undefined): Profil | undefined {
  return PROFILS[typeCompte].find((p) => p.cle === cle);
}

/** Vrai si le module est mis en avant. Sans profil choisi, tout l'est. */
export function estMisEnAvant(typeCompte: TypeCompte, cle: string | null | undefined, href: string): boolean {
  const modules = trouverProfil(typeCompte, cle)?.modules;
  return !modules || TOUJOURS.includes(href) || modules.includes(href);
}
