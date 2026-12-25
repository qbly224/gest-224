// Retrouver une fonction en décrivant son besoin ("je veux relancer un
// client"). Volontairement sans IA ni service externe : un catalogue de
// mots-clés et une comparaison tolérante aux accents et aux terminaisons.
import type { TypeCompte } from "@prisma/client";
import type { DomaineAcces } from "./permissions-shared";

export type Fonction = {
  // Clé du libellé dans messages/*.json, sous app.fonctions.
  cle: string;
  href: string;
  motsCles: string;
  domaine?: DomaineAcces;
  proprietaire?: boolean;
};

const PARTICULIER: Fonction[] = [
  { cle: "importer", href: "/importer", motsCles: "importer fichier csv excel reprendre migrer liste import file" },
  { cle: "profil", href: "/profil-espace", motsCles: "personnaliser menu métier profil modules modèles simplifier customize", proprietaire: true },
  { cle: "aujourdhui", href: "/aujourdhui", motsCles: "aujourd'hui priorités retard échéances semaine à faire planning today" },
  { cle: "tache", href: "/taches/nouveau", motsCles: "tâche todo liste rappel à faire task reminder" },
  { cle: "evenement", href: "/calendrier/nouveau", motsCles: "rendez-vous agenda calendrier événement date planning event calendar appointment" },
  { cle: "note", href: "/notes/nouveau", motsCles: "note écrire idée mémo idea write" },
  { cle: "objectif", href: "/objectifs/nouveau", motsCles: "objectif but projet progresser résolution goal" },
  { cle: "depensePerso", href: "/depenses/nouveau", motsCles: "dépense argent achat payé ticket expense money spent" },
  { cle: "budgetPerso", href: "/depenses", motsCles: "budget finances argent économies comptes dépenses augmentent savings" },
  { cle: "documentPerso", href: "/mes-documents/nouveau", motsCles: "document papier fichier ranger facture justificatif contrat passeport file upload" },
  { cle: "vehicule", href: "/vehicules", motsCles: "voiture véhicule moto assurance contrôle technique car" },
  { cle: "logement", href: "/logements", motsCles: "logement maison appartement loyer bail home rent" },
  { cle: "voyage", href: "/voyages/nouveau", motsCles: "voyage vacances séjour partir trip holiday travel" },
  { cle: "achat", href: "/achats", motsCles: "achat garantie objet courses purchase warranty" },
  { cle: "carriere", href: "/carriere", motsCles: "carrière travail emploi formation diplôme cv job career" },
  { cle: "sport", href: "/sport/programme", motsCles: "sport entraînement programme courir musculation reprendre fitness workout" },
  { cle: "culture", href: "/culture", motsCles: "livre film série lecture culture book movie" },
  { cle: "sante", href: "/sante/nouveau", motsCles: "santé médecin docteur dentiste consultation health doctor" },
  { cle: "contact", href: "/contacts/nouveau", motsCles: "contact proche ami anniversaire téléphone friend birthday" },
  { cle: "automatisation", href: "/automatisations/nouveau", motsCles: "automatiser règle automatique répéter rappel automation rule" },
  { cle: "patrimoine", href: "/patrimoine", motsCles: "patrimoine épargne placement bien valeur assets wealth" },
  { cle: "succession", href: "/succession", motsCles: "succession héritage testament transmission estate" },
  { cle: "gardeRobe", href: "/garde-robe", motsCles: "vêtement habit garde-robe tenue clothes wardrobe" },
  { cle: "jardinage", href: "/jardinage", motsCles: "plante jardin arroser potager plant garden water" },
  { cle: "arbre", href: "/arbre-genealogique", motsCles: "famille généalogie ancêtres parents arbre family tree" },
  { cle: "monEspace", href: "/entreprise", motsCles: "profil compte paramètres mot de passe sécurité double authentification export supprimer settings security password" },
  { cle: "aide", href: "/aide", motsCles: "aide comprendre mode d'emploi tutoriel documentation help guide" },
  { cle: "assistance", href: "/assistance", motsCles: "assistance contacter support problème bug écrire question équipe unigest contact" },
];

const ENTREPRISE: Fonction[] = [
  { cle: "importer", href: "/importer", motsCles: "importer fichier csv excel reprendre migrer liste import file" },
  { cle: "profil", href: "/profil-espace", motsCles: "personnaliser menu métier profil modules modèles simplifier customize", proprietaire: true },
  { cle: "aujourdhui", href: "/aujourdhui", motsCles: "aujourd'hui priorités retard échéances semaine à faire planning today" },
  { cle: "devis", href: "/devis/nouveau", motsCles: "devis estimation proposition prix chiffrer quote estimate" },
  { cle: "facture", href: "/factures/nouveau", motsCles: "facture facturer encaisser invoice bill" },
  { cle: "impayes", href: "/factures?enRetard=1", motsCles: "impayé retard relance relancer paiement payé overdue unpaid late chase" },
  { cle: "avoir", href: "/avoirs", motsCles: "avoir remboursement annuler facture credit note refund" },
  { cle: "bonCommande", href: "/bons-commande/nouveau", motsCles: "bon de commande order" },
  { cle: "bonLivraison", href: "/bons-livraison/nouveau", motsCles: "bon de livraison livrer delivery" },
  { cle: "acompte", href: "/factures-acompte/nouveau", motsCles: "acompte avance deposit" },
  { cle: "recurrente", href: "/factures-recurrentes/nouveau", motsCles: "abonnement récurrente chaque mois automatique mensuelle recurring" },
  { cle: "client", href: "/clients/nouveau", motsCles: "client prospect contact customer" },
  { cle: "prestation", href: "/catalogue/nouveau", motsCles: "catalogue produit service prestation article tarif product price" },
  { cle: "depensePro", href: "/depenses/nouveau", motsCles: "dépense justificatif ticket frais achat expense receipt" },
  { cle: "fichier", href: "/documents/nouveau", motsCles: "document contrat assurance attestation kbis fichier ranger expiration file upload" },
  { cle: "chantier", href: "/chantiers/nouveau", motsCles: "chantier projet intervention mission planifier project job" },
  { cle: "rapport", href: "/rapport", motsCles: "rapport comptable comptabilité export fec csv trésorerie chiffre d'affaires dépenses augmentent report accountant" },
  { cle: "entreprise", href: "/entreprise", motsCles: "entreprise logo siret adresse tva paramètres mot de passe sécurité double authentification company settings security" },
  { cle: "abonnement", href: "/abonnement", motsCles: "formule offre prix unigest payer plan subscription billing" },
  { cle: "equipe", href: "/equipe", motsCles: "équipe collaborateur salarié inviter utilisateur accès team invite", proprietaire: true },
  { cle: "automatisation", href: "/automatisations/nouveau", motsCles: "automatiser règle automatique répéter rappel automation rule", proprietaire: true },
  { cle: "comptable", href: "/equipe", motsCles: "inviter expert-comptable comptable accès lecture seule accountant", proprietaire: true },
  { cle: "integration", href: "/integrations", motsCles: "api clé webhook intégration connecter relier logiciel zapier développeur synchroniser integration connect developer", proprietaire: true },
  { cle: "aide", href: "/aide", motsCles: "aide comprendre mode d'emploi tutoriel documentation help guide" },
  { cle: "assistance", href: "/assistance", motsCles: "assistance contacter support problème bug écrire question équipe unigest contact" },
];

const ASSOCIATION: Fonction[] = [
  { cle: "importer", href: "/importer", motsCles: "importer fichier csv excel reprendre migrer liste import file", domaine: "membres" },
  { cle: "profil", href: "/profil-espace", motsCles: "personnaliser menu métier profil modules modèles simplifier customize", proprietaire: true },
  { cle: "aujourdhui", href: "/aujourdhui", motsCles: "aujourd'hui priorités retard échéances semaine à faire planning today" },
  { cle: "membre", href: "/membres/nouveau", motsCles: "membre adhérent bénévole inscrire member volunteer", domaine: "membres" },
  { cle: "cotisation", href: "/cotisations/nouveau", motsCles: "cotisation adhésion encaisser reçu fee dues", domaine: "cotisations" },
  { cle: "cotisationsImpayees", href: "/cotisations?statut=impayees", motsCles: "impayé retard relance relancer cotisation unpaid", domaine: "cotisations" },
  { cle: "reunion", href: "/reunions/nouveau", motsCles: "réunion assemblée générale bureau événement convocation compte rendu meeting", domaine: "reunions" },
  { cle: "annonce", href: "/annonces/nouveau", motsCles: "annonce message informer membres email communiquer announcement", domaine: "annonces" },
  { cle: "documentAsso", href: "/documents/nouveau", motsCles: "document statuts pv rapport fichier ranger file", domaine: "documents" },
  { cle: "depenseAsso", href: "/depenses/nouveau", motsCles: "dépense justificatif ticket frais expense receipt", domaine: "depenses" },
  { cle: "don", href: "/dons/nouveau", motsCles: "don donateur mécénat donation", domaine: "dons" },
  { cle: "budget", href: "/budget/nouveau", motsCles: "budget prévisionnel prévoir forecast", domaine: "budget" },
  { cle: "rapport", href: "/rapport", motsCles: "rapport financier bilan trésorerie comptes dépenses augmentent report", domaine: "rapport" },
  { cle: "association", href: "/entreprise", motsCles: "association logo rna adresse paramètres mot de passe sécurité settings security", domaine: "entreprise" },
  { cle: "abonnement", href: "/abonnement", motsCles: "formule offre prix unigest payer plan subscription billing", domaine: "abonnement" },
  { cle: "equipe", href: "/equipe", motsCles: "équipe trésorier secrétaire inviter rôle accès team invite", proprietaire: true },
  { cle: "automatisation", href: "/automatisations/nouveau", motsCles: "automatiser règle automatique répéter rappel automation rule", proprietaire: true },
  { cle: "comptable", href: "/equipe", motsCles: "inviter expert-comptable comptable accès lecture seule accountant", proprietaire: true },
  { cle: "integration", href: "/integrations", motsCles: "api clé webhook intégration connecter relier logiciel zapier développeur synchroniser integration connect developer", proprietaire: true },
  { cle: "aide", href: "/aide", motsCles: "aide comprendre mode d'emploi tutoriel documentation help guide" },
  { cle: "assistance", href: "/assistance", motsCles: "assistance contacter support problème bug écrire question équipe unigest contact" },
];

const CATALOGUE: Record<TypeCompte, Fonction[]> = {
  particulier: PARTICULIER,
  entreprise: ENTREPRISE,
  association: ASSOCIATION,
};

const MOTS_VIDES = new Set(
  ("je j tu il on nous vous veux voudrais souhaite peux dois comment faire fais un une le la les l mon ma mes ton ta tes " +
    "de du des d pour par pas ne a au aux en et ou que qui quoi avec sur dans ce cette ces est sont i want to how do the a an my of for")
    .split(" ")
);

// Verbes passe-partout : ils départagent, sans jamais suffire à eux seuls.
const MOTS_GENERIQUES = new Set(
  "creer ajouter nouveau nouvelle voir gerer suivre mettre enregistrer saisir preparer prepare create add new see manage".split(" ")
);

export function normaliser(texte: string): string[] {
  return texte
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((mot) => mot.length > 1 && !MOTS_VIDES.has(mot));
}

export function ressemble(a: string, b: string): boolean {
  if (a === b || a === `${b}s` || b === `${a}s`) return true;
  if (a.length < 4 || b.length < 4) return false;
  // Même radical : "relancer"/"relance", "facturer"/"facture".
  const radical = Math.max(4, Math.min(a.length, b.length) - 2);
  return a.slice(0, radical) === b.slice(0, radical);
}

export function chercherFonctions(
  requete: string,
  options: {
    typeCompte: TypeCompte;
    libelle: (cle: string) => string;
    autorise?: (fonction: Fonction) => boolean;
    limite?: number;
  }
): Fonction[] {
  const mots = normaliser(requete);
  const motsUtiles = mots.filter((m) => !MOTS_GENERIQUES.has(m));
  if (motsUtiles.length === 0) return [];

  return CATALOGUE[options.typeCompte]
    .filter((f) => options.autorise?.(f) ?? true)
    .map((fonction) => {
      const libelle = normaliser(options.libelle(fonction.cle));
      const cles = normaliser(fonction.motsCles);
      let score = 0;
      let utile = false;
      for (const mot of mots) {
        const poids = libelle.some((l) => ressemble(mot, l)) ? 2 : cles.some((c) => ressemble(mot, c)) ? 1 : 0;
        if (MOTS_GENERIQUES.has(mot)) score += poids * 0.1;
        else if (poids > 0) {
          score += poids;
          utile = true;
        }
      }
      return { fonction, score: utile ? score : 0 };
    })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, options.limite ?? 5)
    .map((r) => r.fonction);
}
