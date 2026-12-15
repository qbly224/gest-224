import type { PlanAbonnement, TypeCompte } from "@prisma/client";

export type DefinitionPlan = {
  id: PlanAbonnement;
  label: string;
  prixMensuel: number;
  limiteDocumentsParMois: number | null; // null = illimité
  limiteClients: number | null;
  limiteDepensesParMois: number | null;
  limitePdfParMois: number | null;
  // Plafond de membres pour un compte "association" - indépendant de
  // limiteClients (un compte association ne crée jamais de Client).
  limiteMembres: number | null;
  rapportComplet: boolean;
  fonctionnalites: string[];
};

export const PLANS: Record<PlanAbonnement, DefinitionPlan> = {
  gratuit: {
    id: "gratuit",
    label: "Gratuit",
    prixMensuel: 0,
    limiteDocumentsParMois: 4,
    limiteClients: 4,
    limiteDepensesParMois: 0,
    limitePdfParMois: 4,
    limiteMembres: 10,
    rapportComplet: false,
    fonctionnalites: [
      "Entreprise : 4 documents et 4 clients par mois (devis, factures, etc.)",
      "Association : jusqu'à 10 membres",
      "4 générations de PDF par mois",
      "Personnel : toujours gratuit et illimité, inclus",
    ],
  },
  // Un seul plan payant, désormais : accès complet et illimité, quel que
  // soit l'univers (Entreprise, Association ou Personnel - ce dernier déjà
  // gratuit et illimité par ailleurs, cf. limitesEffectives). Le plan Pro
  // à 49 €, qui ne faisait que lever les paliers du Starter, est retiré de
  // la vente : garder deux paliers payants n'avait plus de sens une fois
  // Starter lui-même rendu illimité pour tout le monde.
  starter: {
    id: "starter",
    label: "Starter",
    prixMensuel: 19,
    limiteDocumentsParMois: null,
    limiteClients: null,
    limiteDepensesParMois: null,
    limitePdfParMois: null,
    limiteMembres: null,
    rapportComplet: true,
    fonctionnalites: [
      "Entreprise : documents et clients illimités, chaîne documentaire complète",
      "Association : membres, cotisations et réunions illimités",
      "Comptabilité simplifiée et rapport complet illimités",
      "Personnel : toujours gratuit et illimité, inclus",
    ],
  },
  // Conservé uniquement pour la compatibilité du type Prisma PlanAbonnement
  // (qui garde la valeur "pro" en base - PostgreSQL ne permet pas de
  // retirer une valeur d'enum sans recréer le type) : plus jamais proposé
  // à la vente, cf. LISTE_PLANS ci-dessous.
  pro: {
    id: "pro",
    label: "Pro",
    prixMensuel: 49,
    limiteDocumentsParMois: null,
    limiteClients: null,
    limiteDepensesParMois: null,
    limitePdfParMois: null,
    limiteMembres: null,
    rapportComplet: true,
    fonctionnalites: [],
  },
};

export const LISTE_PLANS = [PLANS.gratuit, PLANS.starter];

export function estPlanValide(value: string): value is PlanAbonnement {
  return value === "gratuit" || value === "starter" || value === "pro";
}

/**
 * Limites réellement applicables à un tenant. Le plan Starter étant
 * désormais illimité pour tous les univers (cf. PLANS.starter plus haut),
 * seul le cas du compte particulier reste un cas particulier : toujours
 * gratuit et illimité, quel que soit `tenant.plan` (cf. lib/actions/auth.ts :
 * signUp force plan="gratuit" pour ce type de compte, jamais de Checkout
 * Stripe).
 */
export function limitesEffectives(tenant: {
  plan: PlanAbonnement;
  typeCompte: TypeCompte;
}): DefinitionPlan {
  if (tenant.typeCompte === "particulier") {
    return {
      ...PLANS.gratuit,
      limiteDocumentsParMois: null,
      limiteClients: null,
      limiteDepensesParMois: null,
      limitePdfParMois: null,
      limiteMembres: null,
    };
  }
  return PLANS[tenant.plan];
}

/**
 * Identifiant du Price Stripe associé à un plan payant - configuré via
 * variables d'environnement (créées dans le dashboard Stripe ou par le
 * script de provisionnement, cf. scripts/stripe-setup.ts). `null` pour
 * gratuit (rien à facturer) ou tant que la variable n'est pas encore posée.
 */
export function stripePriceId(plan: PlanAbonnement): string | null {
  if (plan === "starter") return process.env.STRIPE_PRICE_STARTER || null;
  return null;
}
