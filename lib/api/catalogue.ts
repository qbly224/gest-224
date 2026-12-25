// Description de l'API publique. Source unique : la page /developpeurs, le
// fichier OpenAPI et les contrôles du serveur (champs et filtres acceptés)
// en sont tous tirés.
import type { TypeCompte } from "@prisma/client";
import { TAUX_TVA_AUTORISES } from "../validation/article";

/** Français, anglais. */
export type Texte = readonly [string, string];
export type TypeChamp = "texte" | "nombre" | "booleen" | "jour" | "instant" | "identifiant" | "lignes";

export type Champ = {
  nom: string;
  type: TypeChamp;
  valeurs?: readonly string[];
  doc: Texte;
  exemple: unknown;
  /** Absent : renvoyé en lecture seulement. */
  creation?: "requis" | "facultatif";
  toujoursRempli?: boolean;
};

export type Filtre = { nom: string; type: "jour" | "identifiant" | "choix"; valeurs?: readonly string[]; doc: Texte };

export type NomRessource =
  | "clients"
  | "articles"
  | "documents"
  | "recettes"
  | "depenses"
  | "membres"
  | "cotisations"
  | "dons";

export type Ressource = {
  nom: NomRessource;
  univers: readonly TypeCompte[];
  titre: Texte;
  doc: Texte;
  creation: boolean;
  champs: Champ[];
  filtres: Filtre[];
};

export const PAR_PAGE = 50;
export const PAR_PAGE_MAX = 100;
export const REQUETES_PAR_MINUTE = 120;

const ID = "3f0c1f5e-8a55-4a0e-9b8e-2f6f3a1f7c10";
const ID2 = "b7f2b6de-0f0e-4d6b-8d53-5f4be0c1a9d2";

const id: Champ = { nom: "id", type: "identifiant", doc: ["Identifiant.", "Identifier."], exemple: ID, toujoursRempli: true };
const creeLe: Champ = {
  nom: "creeLe",
  type: "instant",
  doc: ["Date et heure d'enregistrement (UTC).", "When it was recorded (UTC)."],
  exemple: "2026-03-02T09:15:00.000Z",
  toujoursRempli: true,
};
const actif: Champ = {
  nom: "actif",
  type: "booleen",
  doc: ["Faux si la fiche a été désactivée.", "False once the record has been deactivated."],
  exemple: true,
  toujoursRempli: true,
};
const notes: Champ = { nom: "notes", type: "texte", doc: ["Notes internes.", "Internal notes."], exemple: null, creation: "facultatif" };

const adresse = (creation: "requis" | "facultatif"): Champ[] => [
  { nom: "adresseLigne1", type: "texte", doc: ["Adresse.", "Address."], exemple: "12 rue des Lilas", creation },
  { nom: "adresseLigne2", type: "texte", doc: ["Complément d'adresse.", "Address line 2."], exemple: null, creation: "facultatif" },
  { nom: "codePostal", type: "texte", doc: ["Code postal.", "Postcode."], exemple: "69003", creation },
  { nom: "ville", type: "texte", doc: ["Ville.", "City."], exemple: "Lyon", creation },
  { nom: "pays", type: "texte", doc: ["Pays. France par défaut.", "Country. Defaults to France."], exemple: "France", creation: "facultatif", toujoursRempli: true },
];

export const CHAMPS_LIGNE: Champ[] = [
  { nom: "articleId", type: "identifiant", doc: ["Article du catalogue, facultatif. Il ne remplit pas les autres champs.", "Optional catalogue item. It does not fill in the other fields."], exemple: null, creation: "facultatif" },
  { nom: "designation", type: "texte", doc: ["Intitulé.", "Label."], exemple: "Pose de carrelage", creation: "requis", toujoursRempli: true },
  { nom: "description", type: "texte", doc: ["Détail.", "Details."], exemple: null, creation: "facultatif" },
  { nom: "uniteMesure", type: "texte", doc: ["Unité.", "Unit."], exemple: "m²", creation: "facultatif" },
  { nom: "quantite", type: "nombre", doc: ["Quantité. Négative sur un avoir.", "Quantity. Negative on a credit note."], exemple: 20, creation: "requis", toujoursRempli: true },
  { nom: "prixUnitaireHt", type: "nombre", doc: ["Prix unitaire hors taxes, en euros.", "Unit price excluding tax, in euros."], exemple: 45, creation: "requis", toujoursRempli: true },
  { nom: "tauxTva", type: "nombre", valeurs: TAUX_TVA_AUTORISES.map(String), doc: ["Taux de TVA. Requis, sauf en franchise en base où il est ignoré.", "VAT rate. Required, except for VAT-exempt businesses where it is ignored."], exemple: 20, creation: "facultatif" },
  { nom: "remisePourcentage", type: "nombre", doc: ["Remise en %. 0 par défaut.", "Discount in %. Defaults to 0."], exemple: 0, creation: "facultatif", toujoursRempli: true },
  { nom: "montantHt", type: "nombre", doc: ["Total hors taxes de la ligne.", "Line total excluding tax."], exemple: 900, toujoursRempli: true },
];

export const TYPES_DOCUMENT = ["devis", "bon_commande", "bon_livraison", "facture", "facture_acompte", "facture_avoir"] as const;
export const TYPES_DOCUMENT_CREABLES = ["devis", "bon_commande", "bon_livraison", "facture", "facture_acompte"] as const;
const STATUTS_DOCUMENT = ["brouillon", "envoye", "accepte", "refuse", "converti", "livre", "payee_partiellement", "payee", "en_retard", "annule"] as const;

export const FILTRE_COMMUN: Filtre = {
  nom: "creeDepuis",
  type: "jour",
  doc: ["Seulement ce qui a été enregistré à partir de ce jour (UTC).", "Only what was recorded from this day onwards (UTC)."],
};

export const RESSOURCES: Ressource[] = [
  {
    nom: "clients",
    univers: ["entreprise"],
    titre: ["Clients", "Clients"],
    doc: ["Vos clients, professionnels et particuliers.", "Your clients, businesses and individuals."],
    creation: true,
    filtres: [],
    champs: [
      id,
      { nom: "type", type: "texte", valeurs: ["professionnel", "particulier"], doc: ["Type de client.", "Type of client."], exemple: "professionnel", creation: "requis", toujoursRempli: true },
      { nom: "raisonSociale", type: "texte", doc: ["Requis pour un professionnel.", "Business name, required for a business."], exemple: "Boulangerie Martin", creation: "facultatif" },
      { nom: "siret", type: "texte", doc: ["Numéro SIRET.", "SIRET number."], exemple: null, creation: "facultatif" },
      { nom: "numeroTvaIntracom", type: "texte", doc: ["Numéro de TVA intracommunautaire.", "EU VAT number."], exemple: null, creation: "facultatif" },
      { nom: "civilite", type: "texte", doc: ["Civilité.", "Title."], exemple: null, creation: "facultatif" },
      { nom: "nom", type: "texte", doc: ["Nom. Requis pour un particulier.", "Last name, required for an individual."], exemple: null, creation: "facultatif" },
      { nom: "prenom", type: "texte", doc: ["Prénom.", "First name."], exemple: null, creation: "facultatif" },
      ...adresse("requis"),
      { nom: "email", type: "texte", doc: ["Adresse email.", "Email address."], exemple: "contact@boulangerie-martin.example", creation: "facultatif" },
      { nom: "telephone", type: "texte", doc: ["Téléphone.", "Phone."], exemple: null, creation: "facultatif" },
      notes,
      { nom: "relanceFrequence", type: "texte", valeurs: ["desactivee", "1", "7", "10", "15", "30"], doc: ["Jours entre deux relances d'une facture en retard. 7 par défaut.", "Days between two reminders for an overdue invoice. Defaults to 7."], exemple: "7", creation: "facultatif", toujoursRempli: true },
      actif,
      creeLe,
    ],
  },
  {
    nom: "articles",
    univers: ["entreprise"],
    titre: ["Catalogue", "Catalogue"],
    doc: ["Vos produits et prestations.", "Your products and services."],
    creation: true,
    filtres: [],
    champs: [
      id,
      { nom: "type", type: "texte", valeurs: ["produit", "service"], doc: ["Produit ou service.", "Product or service."], exemple: "service", creation: "requis", toujoursRempli: true },
      { nom: "reference", type: "texte", doc: ["Référence interne.", "Internal reference."], exemple: "CAR-01", creation: "facultatif" },
      { nom: "designation", type: "texte", doc: ["Intitulé.", "Label."], exemple: "Pose de carrelage", creation: "requis", toujoursRempli: true },
      { nom: "description", type: "texte", doc: ["Détail.", "Details."], exemple: null, creation: "facultatif" },
      { nom: "uniteMesure", type: "texte", doc: ["Unité. « unité » par défaut.", "Unit. Defaults to “unité”."], exemple: "m²", creation: "facultatif" },
      { nom: "prixUnitaireHt", type: "nombre", doc: ["Prix unitaire hors taxes, en euros.", "Unit price excluding tax, in euros."], exemple: 45, creation: "requis", toujoursRempli: true },
      { nom: "tauxTva", type: "nombre", valeurs: TAUX_TVA_AUTORISES.map(String), doc: ["Taux de TVA. Requis, sauf en franchise en base où il est ignoré.", "VAT rate. Required, except for VAT-exempt businesses where it is ignored."], exemple: 20, creation: "facultatif" },
      actif,
      creeLe,
    ],
  },
  {
    nom: "documents",
    univers: ["entreprise"],
    titre: ["Devis, factures et bons", "Quotes, invoices and orders"],
    doc: [
      "Tous vos documents de vente. Un document créé par l'API reste un brouillon : vous le relisez et l'envoyez depuis UniGest. L'API ne modifie ni ne supprime un document.",
      "All your sales documents. A document created through the API stays a draft: you review and send it from UniGest. The API never edits or deletes a document.",
    ],
    creation: true,
    filtres: [
      { nom: "type", type: "choix", valeurs: TYPES_DOCUMENT, doc: ["Type de document.", "Type of document."] },
      { nom: "statut", type: "choix", valeurs: STATUTS_DOCUMENT, doc: ["Statut enregistré.", "Recorded status."] },
      { nom: "clientId", type: "identifiant", doc: ["Documents d'un client.", "Documents of one client."] },
    ],
    champs: [
      id,
      { nom: "type", type: "texte", valeurs: TYPES_DOCUMENT, doc: ["Type de document. Un avoir (facture_avoir) ne se crée que depuis UniGest.", "Type of document. A credit note (facture_avoir) can only be created in UniGest."], exemple: "devis", creation: "requis", toujoursRempli: true },
      { nom: "numero", type: "texte", doc: ["Numéro, attribué par UniGest.", "Number, assigned by UniGest."], exemple: "DEV-2026-0012", toujoursRempli: true },
      { nom: "statut", type: "texte", valeurs: STATUTS_DOCUMENT, doc: ["Statut. Une facture dont l'échéance est passée garde le statut « envoye » : comparez dateEcheance.", "Status. An invoice past its due date keeps the “envoye” status: compare dateEcheance."], exemple: "brouillon", toujoursRempli: true },
      { nom: "clientId", type: "identifiant", doc: ["Client concerné.", "Client."], exemple: ID2, creation: "requis", toujoursRempli: true },
      { nom: "documentOrigineId", type: "identifiant", doc: ["Document dont il est issu (devis converti, facture d'un avoir).", "Document it comes from (converted quote, invoice of a credit note)."], exemple: null },
      { nom: "dateEmission", type: "jour", doc: ["Date d'émission.", "Issue date."], exemple: "2026-03-02", creation: "requis", toujoursRempli: true },
      { nom: "dateEcheance", type: "jour", doc: ["Date d'échéance.", "Due date."], exemple: "2026-04-01", creation: "facultatif" },
      { nom: "conditionsPaiement", type: "texte", doc: ["Conditions de paiement.", "Payment terms."], exemple: "Paiement à 30 jours", creation: "facultatif" },
      { nom: "tauxPenaliteRetard", type: "nombre", doc: ["Pénalités de retard en %, factures seulement. 10 par défaut.", "Late payment penalty in %, invoices only. Defaults to 10."], exemple: null, creation: "facultatif" },
      notes,
      { nom: "lignes", type: "lignes", doc: ["Lignes du document, 200 au plus.", "Document lines, 200 at most."], exemple: null, creation: "requis", toujoursRempli: true },
      { nom: "montantHt", type: "nombre", doc: ["Total hors taxes, calculé par UniGest.", "Total excluding tax, computed by UniGest."], exemple: 900, toujoursRempli: true },
      { nom: "montantTva", type: "nombre", doc: ["Total de TVA, calculé par UniGest.", "Total VAT, computed by UniGest."], exemple: 180, toujoursRempli: true },
      { nom: "montantTtc", type: "nombre", doc: ["Total toutes taxes comprises, calculé par UniGest.", "Total including tax, computed by UniGest."], exemple: 1080, toujoursRempli: true },
      { nom: "envoyeLe", type: "instant", doc: ["Date d'envoi.", "When it was sent."], exemple: null },
      { nom: "payeLe", type: "instant", doc: ["Date de paiement.", "When it was paid."], exemple: null },
      creeLe,
    ],
  },
  {
    nom: "recettes",
    univers: ["entreprise"],
    titre: ["Encaissements", "Payments received"],
    doc: ["Enregistrés par UniGest quand une facture est marquée payée. Lecture seule.", "Recorded by UniGest when an invoice is marked as paid. Read-only."],
    creation: false,
    filtres: [],
    champs: [
      id,
      { nom: "documentId", type: "identifiant", doc: ["Facture payée.", "Paid invoice."], exemple: ID2, toujoursRempli: true },
      { nom: "montant", type: "nombre", doc: ["Montant en euros.", "Amount in euros."], exemple: 1080, toujoursRempli: true },
      { nom: "datePaiement", type: "jour", doc: ["Date de paiement.", "Payment date."], exemple: "2026-03-20", toujoursRempli: true },
      creeLe,
    ],
  },
  {
    nom: "depenses",
    univers: ["entreprise", "association"],
    titre: ["Dépenses", "Expenses"],
    doc: ["Vos dépenses. Les justificatifs ne passent pas par l'API.", "Your expenses. Receipts are not available through the API."],
    creation: true,
    filtres: [],
    champs: [
      id,
      { nom: "date", type: "jour", doc: ["Date de la dépense.", "Expense date."], exemple: "2026-03-02", creation: "requis", toujoursRempli: true },
      { nom: "libelle", type: "texte", doc: ["Libellé.", "Label."], exemple: "Fournitures", creation: "requis", toujoursRempli: true },
      { nom: "montant", type: "nombre", doc: ["Montant en euros.", "Amount in euros."], exemple: 42.5, creation: "requis", toujoursRempli: true },
      { nom: "categorie", type: "texte", doc: ["Catégorie.", "Category."], exemple: "Matériel", creation: "facultatif" },
      creeLe,
    ],
  },
  {
    nom: "membres",
    univers: ["association"],
    titre: ["Membres", "Members"],
    doc: ["Les membres de l'association.", "The association's members."],
    creation: true,
    filtres: [{ nom: "statut", type: "choix", valeurs: ["actif", "suspendu", "radie"], doc: ["Statut du membre.", "Member status."] }],
    champs: [
      id,
      { nom: "civilite", type: "texte", doc: ["Civilité.", "Title."], exemple: null, creation: "facultatif" },
      { nom: "prenom", type: "texte", doc: ["Prénom.", "First name."], exemple: "Camille", creation: "requis", toujoursRempli: true },
      { nom: "nom", type: "texte", doc: ["Nom.", "Last name."], exemple: "Durand", creation: "requis", toujoursRempli: true },
      { nom: "email", type: "texte", doc: ["Adresse email.", "Email address."], exemple: "camille@asso.example", creation: "facultatif" },
      { nom: "telephone", type: "texte", doc: ["Téléphone.", "Phone."], exemple: null, creation: "facultatif" },
      ...adresse("facultatif"),
      { nom: "dateAdhesion", type: "jour", doc: ["Date d'adhésion.", "Joining date."], exemple: "2026-01-10", creation: "requis", toujoursRempli: true },
      { nom: "role", type: "texte", valeurs: ["president", "vice_president", "tresorier", "secretaire", "membre"], doc: ["Fonction dans l'association. « membre » par défaut. Ne donne aucun accès à UniGest.", "Role in the association. Defaults to “membre”. Grants no access to UniGest."], exemple: "membre", creation: "facultatif", toujoursRempli: true },
      { nom: "statut", type: "texte", valeurs: ["actif", "suspendu", "radie"], doc: ["Statut. « actif » par défaut.", "Status. Defaults to “actif”."], exemple: "actif", creation: "facultatif", toujoursRempli: true },
      notes,
      creeLe,
    ],
  },
  {
    nom: "cotisations",
    univers: ["association"],
    titre: ["Cotisations", "Membership fees"],
    doc: ["Les cotisations des membres, payées ou non.", "Members' fees, paid or not."],
    creation: true,
    filtres: [{ nom: "membreId", type: "identifiant", doc: ["Cotisations d'un membre.", "Fees of one member."] }],
    champs: [
      id,
      { nom: "membreId", type: "identifiant", doc: ["Membre concerné.", "Member."], exemple: ID2, creation: "requis", toujoursRempli: true },
      { nom: "periode", type: "texte", doc: ["Période, par exemple « 2026 ».", "Period, for example “2026”."], exemple: "2026", creation: "requis", toujoursRempli: true },
      { nom: "montant", type: "nombre", doc: ["Montant en euros.", "Amount in euros."], exemple: 30, creation: "requis", toujoursRempli: true },
      { nom: "datePaiement", type: "jour", doc: ["Date de paiement. Vide si la cotisation n'est pas payée.", "Payment date. Empty while the fee is unpaid."], exemple: "2026-01-15", creation: "facultatif" },
      { nom: "moyenPaiement", type: "texte", doc: ["Moyen de paiement.", "Payment method."], exemple: "virement", creation: "facultatif" },
      creeLe,
    ],
  },
  {
    nom: "dons",
    univers: ["association"],
    titre: ["Dons et subventions", "Donations and grants"],
    doc: ["Les dons et subventions reçus.", "Donations and grants received."],
    creation: true,
    filtres: [{ nom: "type", type: "choix", valeurs: ["don", "subvention"], doc: ["Don ou subvention.", "Donation or grant."] }],
    champs: [
      id,
      { nom: "type", type: "texte", valeurs: ["don", "subvention"], doc: ["Don ou subvention.", "Donation or grant."], exemple: "don", creation: "requis", toujoursRempli: true },
      { nom: "donateur", type: "texte", doc: ["Donateur ou financeur.", "Donor or funder."], exemple: "Alex Petit", creation: "requis", toujoursRempli: true },
      { nom: "montant", type: "nombre", doc: ["Montant en euros.", "Amount in euros."], exemple: 100, creation: "requis", toujoursRempli: true },
      { nom: "date", type: "jour", doc: ["Date.", "Date."], exemple: "2026-02-14", creation: "requis", toujoursRempli: true },
      notes,
      creeLe,
    ],
  },
];

export const trouverRessource = (nom: string) => RESSOURCES.find((r) => r.nom === nom);

const valeurExemple = (c: Champ, creation: boolean): unknown =>
  c.type === "lignes" ? [exempleDe(CHAMPS_LIGNE, creation)] : c.exemple;

function exempleDe(champs: Champ[], creation: boolean) {
  return Object.fromEntries(
    champs
      .filter((c) => !creation || (c.creation && c.exemple !== null) || (c.creation && c.type === "lignes"))
      .map((c) => [c.nom, valeurExemple(c, creation)])
  );
}

/** Exemple de réponse, ou de corps à envoyer pour une création. */
export const exemple = (r: Ressource, creation = false) => exempleDe(r.champs, creation);
