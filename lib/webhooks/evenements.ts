// Événements proposés aux webhooks, et action du journal d'audit
// (lib/audit.ts) qui déclenche chacun d'eux.
import type { NomRessource, Texte } from "../api/catalogue";
import type { TypeCompte } from "@prisma/client";

export type Evenement = {
  nom: string;
  action: string;
  ressource: NomRessource;
  univers: readonly TypeCompte[];
  doc: Texte;
};

const ENTREPRISE = ["entreprise"] as const;
const ASSOCIATION = ["association"] as const;

export const EVENEMENTS: Evenement[] = [
  { nom: "client.cree", action: "client.cree", ressource: "clients", univers: ENTREPRISE, doc: ["Client créé", "Client created"] },
  { nom: "document.envoye", action: "document.envoye", ressource: "documents", univers: ENTREPRISE, doc: ["Devis, facture ou bon envoyé", "Quote, invoice or order sent"] },
  { nom: "document.paye", action: "document.paye", ressource: "documents", univers: ENTREPRISE, doc: ["Facture marquée payée", "Invoice marked as paid"] },
  { nom: "devis.accepte", action: "devis.accepte", ressource: "documents", univers: ENTREPRISE, doc: ["Devis accepté", "Quote accepted"] },
  { nom: "devis.refuse", action: "devis.refuse", ressource: "documents", univers: ENTREPRISE, doc: ["Devis refusé", "Quote declined"] },
  { nom: "membre.cree", action: "membre.cree", ressource: "membres", univers: ASSOCIATION, doc: ["Membre ajouté", "Member added"] },
  { nom: "cotisation.creee", action: "cotisation.creee", ressource: "cotisations", univers: ASSOCIATION, doc: ["Cotisation enregistrée", "Membership fee recorded"] },
  { nom: "cotisation.payee", action: "cotisation.marquee_payee", ressource: "cotisations", univers: ASSOCIATION, doc: ["Cotisation marquée payée", "Membership fee marked as paid"] },
  { nom: "don.cree", action: "don.cree", ressource: "dons", univers: ASSOCIATION, doc: ["Don ou subvention enregistré", "Donation or grant recorded"] },
  { nom: "depense.creee", action: "depense.creee", ressource: "depenses", univers: ["entreprise", "association"], doc: ["Dépense enregistrée", "Expense recorded"] },
];

export const evenementsPour = (typeCompte: TypeCompte) => EVENEMENTS.filter((e) => e.univers.includes(typeCompte));

/** Envoyé par le bouton « Tester », jamais proposé à l'abonnement. */
export const EVENEMENT_TEST = "test";
