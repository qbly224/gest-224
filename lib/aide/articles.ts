// Contenu du centre d'aide. Un nom de bouton ou de menu s'écrit [[clé]], avec
// sa clé dans messages/*.json : l'article affiche toujours le libellé réel de
// l'écran, dans la langue de l'utilisateur.
import type { TypeCompte } from "@prisma/client";
import type { DomaineAcces } from "../permissions-shared";

type Texte = { titre: string; etapes: string[]; note?: string };

export type Article = {
  id: string;
  theme: "demarrer" | "ventes" | "comptabilite" | "association" | "quotidien" | "documents" | "compte";
  univers: TypeCompte[];
  // Écrans où l'article est proposé en premier.
  ecrans: string[];
  // Écran à ouvrir pour passer à l'action.
  lien: string;
  motsCles: string;
  proprietaire?: boolean;
  domaine?: DomaineAcces;
  // Utile aussi à un comptable invité.
  comptable?: boolean;
  fr: Texte;
  en: Texte;
};

const TOUS: TypeCompte[] = ["particulier", "entreprise", "association"];
const ORGANISATIONS: TypeCompte[] = ["entreprise", "association"];

export const THEMES: Article["theme"][] = [
  "demarrer",
  "ventes",
  "association",
  "quotidien",
  "comptabilite",
  "documents",
  "compte",
];

export const ARTICLES: Article[] = [
  {
    id: "aujourdhui",
    theme: "demarrer",
    univers: TOUS,
    ecrans: ["/aujourdhui", "/tableau-de-bord"],
    lien: "/aujourdhui",
    motsCles: "priorités retard échéance semaine anticiper today overdue",
    fr: {
      titre: "Savoir quoi faire aujourd'hui",
      etapes: [
        "Ouvrez [[shell.nav.aujourdhui]] : vos retards et les 7 prochains jours y sont réunis.",
        "Si vous avez plusieurs espaces, chaque ligne indique l'espace concerné. Vous seul voyez cette vue d'ensemble.",
        "La partie [[app.aujourdhui.anticipation.titre]] signale ce qui risque d'arriver, par exemple un paiement probablement en retard.",
      ],
      note: "Ces prévisions suivent des règles simples appliquées à vos données. Ce sont des estimations, pas des certitudes.",
    },
    en: {
      titre: "Know what to do today",
      etapes: [
        "Open [[shell.nav.aujourdhui]]: what is overdue and the next 7 days are gathered there.",
        "If you have several spaces, each line shows which one it belongs to. Only you see this overview.",
        "The [[app.aujourdhui.anticipation.titre]] section flags what may happen, such as a payment that is likely to be late.",
      ],
      note: "These forecasts apply simple rules to your data. They are estimates, not certainties.",
    },
  },
  {
    id: "menu",
    theme: "demarrer",
    univers: TOUS,
    ecrans: ["/profil-espace"],
    lien: "/profil-espace",
    motsCles: "simplifier modules métier trop compliqué cacher customize hide",
    proprietaire: true,
    fr: {
      titre: "Alléger le menu",
      etapes: [
        "Ouvrez [[shell.nav.personnaliser]], en bas du menu.",
        "Choisissez le profil qui vous ressemble, puis cliquez sur [[app.profils.valider]].",
        "Les autres modules restent disponibles sous [[shell.plusDeModules]]. Vous pouvez changer de profil quand vous voulez.",
      ],
    },
    en: {
      titre: "Simplify the menu",
      etapes: [
        "Open [[shell.nav.personnaliser]] at the bottom of the menu.",
        "Choose the profile that fits you, then click [[app.profils.valider]].",
        "Other modules stay available under [[shell.plusDeModules]]. You can change your profile at any time.",
      ],
    },
  },
  {
    id: "importer",
    theme: "demarrer",
    univers: TOUS,
    ecrans: ["/importer", "/clients", "/catalogue", "/membres", "/contacts"],
    lien: "/importer",
    motsCles: "excel csv reprendre migrer liste existante import spreadsheet",
    domaine: "membres",
    fr: {
      titre: "Reprendre une liste depuis Excel",
      etapes: [
        "Dans Excel, enregistrez votre liste au format CSV.",
        "Depuis la liste concernée, cliquez sur [[app.import.bouton]] et choisissez le fichier.",
        "Vérifiez l'aperçu : rien n'est ajouté avant votre confirmation, et les fiches déjà présentes sont ignorées.",
      ],
    },
    en: {
      titre: "Bring in a list from Excel",
      etapes: [
        "In Excel, save your list in CSV format.",
        "From the matching list, click [[app.import.bouton]] and choose the file.",
        "Check the preview: nothing is added before you confirm, and existing records are skipped.",
      ],
    },
  },
  {
    id: "automatisations",
    theme: "demarrer",
    univers: TOUS,
    ecrans: ["/automatisations"],
    lien: "/automatisations",
    motsCles: "rappel automatique règle email prévenir reminder rule",
    proprietaire: true,
    fr: {
      titre: "Recevoir des rappels automatiques",
      etapes: [
        "Ouvrez [[shell.nav.automatisations]] et cliquez sur [[app.automatisations.nouveauBouton]], ou partez d'un modèle.",
        "Choisissez l'événement à surveiller et le délai.",
        "Chaque matin, UniGest vérifie vos règles et vous envoie un email si besoin.",
      ],
      note: "Une règle agit le jour exact du délai choisi : elle ne rattrape pas les dates déjà passées.",
    },
    en: {
      titre: "Get automatic reminders",
      etapes: [
        "Open [[shell.nav.automatisations]] and click [[app.automatisations.nouveauBouton]], or start from a template.",
        "Choose the event to watch and the delay.",
        "Every morning, UniGest checks your rules and emails you when needed.",
      ],
      note: "A rule acts on the exact day of the chosen delay: it does not catch up on past dates.",
    },
  },
  {
    id: "devis-facture",
    theme: "ventes",
    univers: ["entreprise"],
    ecrans: ["/devis", "/factures", "/bons-commande"],
    lien: "/devis/nouveau",
    motsCles: "créer devis transformer convertir facture accepté quote invoice",
    fr: {
      titre: "Du devis à la facture",
      etapes: [
        "Créez le devis avec [[app.devis.nouveauBouton]], puis utilisez [[app.envoyerActions.envoyer]] sur sa fiche.",
        "Quand le client donne son accord, cliquez sur [[app.documentActions.marquerAccepte]].",
        "Cliquez sur [[app.documentActions.convertirFacture]] : les lignes et le client sont repris, vous n'avez rien à ressaisir.",
        "Quand le paiement arrive, cliquez sur [[app.documentActions.marquerPayee]] sur la facture.",
      ],
    },
    en: {
      titre: "From quote to invoice",
      etapes: [
        "Create the quote with [[app.devis.nouveauBouton]], then use [[app.envoyerActions.envoyer]] on its page.",
        "When the client agrees, click [[app.documentActions.marquerAccepte]].",
        "Click [[app.documentActions.convertirFacture]]: lines and client are carried over, with nothing to retype.",
        "When the payment arrives, click [[app.documentActions.marquerPayee]] on the invoice.",
      ],
    },
  },
  {
    id: "corriger-facture",
    theme: "ventes",
    univers: ["entreprise"],
    ecrans: ["/factures", "/avoirs"],
    lien: "/factures",
    motsCles: "erreur modifier annuler supprimer facture avoir rembourser mistake cancel credit note",
    fr: {
      titre: "Corriger une facture déjà envoyée",
      etapes: [
        "Une facture envoyée ne se modifie plus : la loi impose qu'elle reste inchangée.",
        "Ouvrez la facture et cliquez sur [[app.documentActions.creerAvoir]] pour l'annuler ou la corriger.",
        "Créez ensuite une nouvelle facture juste. Le bouton [[app.documentActions.dupliquer]] reprend la première, prête à être corrigée.",
      ],
      note: "Tant qu'une facture est en brouillon, vous pouvez la modifier librement.",
    },
    en: {
      titre: "Correct an invoice you already sent",
      etapes: [
        "A sent invoice can no longer be edited: the law requires it to stay unchanged.",
        "Open the invoice and click [[app.documentActions.creerAvoir]] to cancel or correct it.",
        "Then create a new, correct invoice. The [[app.documentActions.dupliquer]] button copies the first one, ready to be fixed.",
      ],
      note: "While an invoice is a draft, you can edit it freely.",
    },
  },
  {
    id: "impayes",
    theme: "ventes",
    univers: ["entreprise"],
    ecrans: ["/factures", "/clients", "/entreprise"],
    lien: "/factures?enRetard=1",
    motsCles: "relance relancer retard paiement impayé client overdue unpaid chase",
    fr: {
      titre: "Relancer les factures impayées",
      etapes: [
        "La cloche et [[shell.nav.aujourdhui]] signalent les factures dont l'échéance est dépassée.",
        "Pour des rappels sans y penser, ouvrez [[shell.nav.entreprise]] et cliquez sur [[app.entreprise.relancesActiver]].",
        "Sur la fiche d'un client, réglez [[app.clients.relanceFrequence]], ou excluez-le des relances.",
      ],
      note: "Pensez à marquer payées les factures réglées : sinon, votre client continuera de recevoir des rappels.",
    },
    en: {
      titre: "Chase unpaid invoices",
      etapes: [
        "The bell and [[shell.nav.aujourdhui]] flag invoices past their due date.",
        "For hands-off reminders, open [[shell.nav.entreprise]] and click [[app.entreprise.relancesActiver]].",
        "On a client's page, set [[app.clients.relanceFrequence]], or exclude them from reminders.",
      ],
      note: "Remember to mark paid invoices as paid: otherwise your client keeps receiving reminders.",
    },
  },
  {
    id: "recurrente",
    theme: "ventes",
    univers: ["entreprise"],
    ecrans: ["/factures-recurrentes"],
    lien: "/factures-recurrentes",
    motsCles: "abonnement mensuel répéter forfait chaque mois recurring monthly",
    fr: {
      titre: "Facturer le même client tous les mois",
      etapes: [
        "Ouvrez [[shell.nav.facturesRecurrentes]] et cliquez sur [[app.facturesRecurrentes.nouveauBouton]].",
        "Indiquez le client, la prestation, le montant et la fréquence.",
        "À chaque échéance, une facture est créée en brouillon. Relisez-la, puis envoyez-la.",
      ],
      note: "Rien ne part au client sans vous.",
    },
    en: {
      titre: "Invoice the same client every month",
      etapes: [
        "Open [[shell.nav.facturesRecurrentes]] and click [[app.facturesRecurrentes.nouveauBouton]].",
        "Enter the client, the service, the amount and the frequency.",
        "On each due date, a draft invoice is created. Review it, then send it.",
      ],
      note: "Nothing goes to the client without you.",
    },
  },
  {
    id: "membres-cotisations",
    theme: "association",
    univers: ["association"],
    ecrans: ["/membres", "/cotisations"],
    lien: "/cotisations",
    motsCles: "adhérent adhésion payer reçu member fee receipt",
    domaine: "cotisations",
    fr: {
      titre: "Suivre les cotisations",
      etapes: [
        "Ajoutez vos adhérents dans [[shell.nav.membres]].",
        "Dans [[shell.nav.cotisations]], cliquez sur [[app.cotisations.nouveauBouton]] et indiquez la période et le montant.",
        "À réception du paiement, cliquez sur [[app.cotisations.marquerPayee]]. Vous pouvez alors utiliser [[app.cotisations.telechargerRecu]].",
      ],
      note: "Ce reçu atteste du paiement. Ce n'est pas un reçu fiscal ouvrant droit à une réduction d'impôt.",
    },
    en: {
      titre: "Track membership fees",
      etapes: [
        "Add your members in [[shell.nav.membres]].",
        "In [[shell.nav.cotisations]], click [[app.cotisations.nouveauBouton]] and enter the period and amount.",
        "Once paid, click [[app.cotisations.marquerPayee]]. You can then use [[app.cotisations.telechargerRecu]].",
      ],
      note: "This receipt proves the payment. It is not a tax receipt giving right to a tax reduction.",
    },
  },
  {
    id: "reunion",
    theme: "association",
    univers: ["association"],
    ecrans: ["/reunions"],
    lien: "/reunions",
    motsCles: "assemblée générale présence compte rendu procès verbal meeting minutes",
    domaine: "reunions",
    fr: {
      titre: "Organiser une réunion et diffuser le compte-rendu",
      etapes: [
        "Cliquez sur [[app.reunions.nouveauBouton]], puis cochez les membres invités sur sa fiche.",
        "Le jour venu, notez les présents et cliquez sur [[app.reunions.enregistrerPresences]].",
        "Écrivez le compte-rendu, enregistrez-le, puis cliquez sur [[app.reunions.publierCompteRendu]] : chaque participant ayant une adresse email le reçoit.",
      ],
    },
    en: {
      titre: "Run a meeting and share the minutes",
      etapes: [
        "Click [[app.reunions.nouveauBouton]], then tick the invited members on its page.",
        "On the day, note who is there and click [[app.reunions.enregistrerPresences]].",
        "Write the minutes, save them, then click [[app.reunions.publierCompteRendu]]: every participant with an email address receives them.",
      ],
    },
  },
  {
    id: "annonce",
    theme: "association",
    univers: ["association"],
    ecrans: ["/annonces"],
    lien: "/annonces",
    motsCles: "message email tous les membres informer newsletter announcement",
    domaine: "annonces",
    fr: {
      titre: "Écrire à tous les membres",
      etapes: [
        "Ouvrez [[shell.nav.annonces]] et cliquez sur [[app.annonces.nouveauBouton]].",
        "Relisez bien : l'annonce part par email à tous les membres actifs ayant une adresse, et l'envoi ne s'annule pas.",
      ],
    },
    en: {
      titre: "Write to all members",
      etapes: [
        "Open [[shell.nav.annonces]] and click [[app.annonces.nouveauBouton]].",
        "Proofread it: the announcement is emailed to every active member with an address, and sending cannot be undone.",
      ],
    },
  },
  {
    id: "budget-association",
    theme: "association",
    univers: ["association"],
    ecrans: ["/budget", "/rapport", "/dons"],
    lien: "/budget",
    motsCles: "prévisionnel réalisé bilan don subvention forecast report",
    domaine: "budget",
    fr: {
      titre: "Préparer le budget et le comparer au réel",
      etapes: [
        "Dans [[shell.nav.budget]], ajoutez vos recettes et dépenses prévues pour l'année.",
        "Au fil de l'année, enregistrez cotisations, dons et dépenses.",
        "Ouvrez [[shell.nav.rapport]] pour comparer le prévu et le réalisé.",
      ],
    },
    en: {
      titre: "Prepare the budget and compare it with reality",
      etapes: [
        "In [[shell.nav.budget]], add the income and expenses planned for the year.",
        "Throughout the year, record fees, donations and expenses.",
        "Open [[shell.nav.rapport]] to compare planned and actual.",
      ],
    },
  },
  {
    id: "taches",
    theme: "quotidien",
    univers: ["particulier"],
    ecrans: ["/taches", "/calendrier"],
    lien: "/taches",
    motsCles: "tâche organiser todo planning task board",
    fr: {
      titre: "Organiser mes tâches",
      etapes: [
        "Dans [[shell.nav.taches]], cliquez sur [[app.taches.nouveauBouton]].",
        "Ajoutez une échéance pour retrouver la tâche dans [[shell.nav.aujourdhui]].",
        "Faites glisser la tâche d'une colonne à l'autre quand elle avance.",
      ],
    },
    en: {
      titre: "Organise my tasks",
      etapes: [
        "In [[shell.nav.taches]], click [[app.taches.nouveauBouton]].",
        "Add a due date to see the task in [[shell.nav.aujourdhui]].",
        "Drag the task from one column to the next as it progresses.",
      ],
    },
  },
  {
    id: "budget-personnel",
    theme: "quotidien",
    univers: ["particulier"],
    ecrans: ["/depenses"],
    lien: "/depenses",
    motsCles: "argent économiser dépenser finances money save spend",
    fr: {
      titre: "Fixer un budget par catégorie",
      etapes: [
        "Enregistrez vos dépenses dans [[shell.nav.finances]] avec [[app.depenses.nouveauBouton]], en indiquant une catégorie.",
        "Quand l'historique est suffisant, UniGest propose un budget calculé sur votre moyenne.",
        "Cliquez sur [[app.depenses.validerBudget]] pour l'adopter.",
      ],
    },
    en: {
      titre: "Set a budget per category",
      etapes: [
        "Record your spending in [[shell.nav.finances]] with [[app.depenses.nouveauBouton]], choosing a category.",
        "Once there is enough history, UniGest suggests a budget based on your average.",
        "Click [[app.depenses.validerBudget]] to adopt it.",
      ],
    },
  },
  {
    id: "depenses",
    theme: "comptabilite",
    univers: ORGANISATIONS,
    ecrans: ["/depenses"],
    lien: "/depenses",
    motsCles: "justificatif ticket frais reçu achat expense receipt",
    domaine: "depenses",
    fr: {
      titre: "Enregistrer une dépense et son justificatif",
      etapes: [
        "Dans [[shell.nav.depenses]], cliquez sur [[app.depenses.nouveauBouton]].",
        "Joignez la facture ou le ticket, en PDF ou en photo (5 Mo maximum par fichier).",
        "Votre comptable, s'il est invité, retrouve la dépense et son justificatif sans que vous ayez à les envoyer.",
      ],
      note: "Les dépenses ne sont pas incluses dans la formule Gratuit.",
    },
    en: {
      titre: "Record an expense and its receipt",
      etapes: [
        "In [[shell.nav.depenses]], click [[app.depenses.nouveauBouton]].",
        "Attach the invoice or receipt, as a PDF or a photo (5 MB maximum per file).",
        "Your accountant, if invited, finds the expense and its receipt without you sending them.",
      ],
      note: "Expenses are not included in the free plan.",
    },
  },
  {
    id: "inviter-comptable",
    theme: "comptabilite",
    univers: ORGANISATIONS,
    ecrans: ["/equipe", "/rapport"],
    lien: "/equipe",
    motsCles: "expert-comptable accès lecture seule partager accountant read-only",
    proprietaire: true,
    fr: {
      titre: "Donner un accès à mon comptable",
      etapes: [
        "Ouvrez [[shell.nav.equipe]], saisissez son nom et son email, et choisissez le rôle [[app.equipe.roles.comptable]].",
        "Il reçoit un lien pour choisir son mot de passe.",
        "Il peut consulter, sur la période de son choix, les ventes, les encaissements, les dépenses et leurs justificatifs, et télécharger les exports. Il ne peut rien modifier.",
        "Pour lui retirer l'accès, cliquez sur [[app.equipe.desactiver]] : l'effet est immédiat.",
      ],
      note: "Il ne voit ni vos devis, ni vos fichiers, ni vos autres espaces.",
    },
    en: {
      titre: "Give my accountant access",
      etapes: [
        "Open [[shell.nav.equipe]], enter their name and email, and choose the [[app.equipe.roles.comptable]] role.",
        "They receive a link to choose their password.",
        "For any period, they can view sales, payments received, expenses and receipts, and download the exports. They cannot change anything.",
        "To remove access, click [[app.equipe.desactiver]]: it takes effect immediately.",
      ],
      note: "They see neither your quotes, nor your files, nor your other spaces.",
    },
  },
  {
    id: "fec",
    theme: "comptabilite",
    univers: ["entreprise"],
    ecrans: ["/rapport", "/recettes"],
    lien: "/rapport",
    motsCles: "fec export écritures contrôle fiscal csv accounting file",
    fr: {
      titre: "Télécharger le fichier des écritures (FEC)",
      etapes: [
        "Ouvrez [[shell.nav.rapport]] et choisissez la période, en bas de la page.",
        "Cliquez sur [[app.rapport.fecTelecharger]].",
        "Faites vérifier le fichier par votre expert-comptable avant de le transmettre à l'administration.",
      ],
      note: "UniGest suit les encaissements et les paiements : les comptes utilisés dans ce fichier sont génériques. Cet export n'est pas inclus dans la formule Gratuit.",
    },
    en: {
      titre: "Download the accounting entries file (FEC)",
      etapes: [
        "Open [[shell.nav.rapport]] and choose the period at the bottom of the page.",
        "Click [[app.rapport.fecTelecharger]].",
        "Have the file checked by your accountant before sending it to the tax authority.",
      ],
      note: "UniGest tracks money received and paid: the accounts used in this file are generic. This export is not included in the free plan.",
    },
  },
  {
    id: "espace-comptable",
    theme: "comptabilite",
    univers: ORGANISATIONS,
    ecrans: ["/comptable"],
    lien: "/comptable",
    motsCles: "période export journal fec justificatif accountant period",
    domaine: "rapport",
    comptable: true,
    fr: {
      titre: "Utiliser l'espace comptable",
      etapes: [
        "Choisissez les dates, puis cliquez sur [[app.comptable.afficher]].",
        "Cliquez sur un numéro de facture ou sur un justificatif pour l'ouvrir.",
        "[[app.comptable.exportJournal]] réunit les entrées et les sorties d'argent de la période dans un tableau.",
      ],
      note: "Les montants suivent les encaissements et les paiements réels, pas les factures en attente.",
    },
    en: {
      titre: "Use the accountant view",
      etapes: [
        "Choose the dates, then click [[app.comptable.afficher]].",
        "Click an invoice number or a receipt to open it.",
        "[[app.comptable.exportJournal]] gathers money in and out for the period in one table.",
      ],
      note: "Amounts follow actual payments, not pending invoices.",
    },
  },
  {
    id: "documents",
    theme: "documents",
    univers: TOUS,
    ecrans: ["/documents", "/mes-documents"],
    lien: "/documents",
    motsCles: "fichier version expiration assurance contrat retrouver file expiry",
    domaine: "documents",
    fr: {
      titre: "Ranger un document et être prévenu avant son expiration",
      etapes: [
        "Ajoutez le document avec un titre et une catégorie (PDF ou image, 5 Mo maximum).",
        "Indiquez une date d'expiration pour une assurance, une pièce d'identité ou un contrat : la cloche vous préviendra 30 jours avant.",
        "Pour le remplacer, ouvrez sa fiche et utilisez [[app.coffre.remplacer]]. L'ancienne version reste téléchargeable.",
        "Pour le retrouver, cherchez un mot de son titre ou de son contenu.",
      ],
      note: "La recherche dans le contenu fonctionne pour les PDF contenant du texte, pas pour les documents scannés ni les photos.",
    },
    en: {
      titre: "File a document and be warned before it expires",
      etapes: [
        "Add the document with a title and a category (PDF or image, 5 MB maximum).",
        "Enter an expiry date for insurance, an ID or a contract: the bell warns you 30 days before.",
        "To replace it, open its page and use [[app.coffre.remplacer]]. The previous version stays available.",
        "To find it, search for a word from its title or content.",
      ],
      note: "Content search works for PDFs containing text, not for scanned documents or photos.",
    },
  },
  {
    id: "partager-document",
    theme: "documents",
    univers: TOUS,
    ecrans: ["/documents", "/mes-documents"],
    lien: "/documents",
    motsCles: "envoyer lien partager fichier externe share link",
    domaine: "documents",
    fr: {
      titre: "Partager un document par lien",
      etapes: [
        "Ouvrez la fiche du document et choisissez une durée : 1, 7 ou 30 jours.",
        "Cliquez sur [[app.coffre.creerLien]] et copiez le lien tout de suite : il ne sera plus affiché.",
        "Pour couper l'accès avant la fin, cliquez sur [[app.coffre.desactiver]].",
      ],
      note: "Toute personne qui possède le lien peut ouvrir le document. Ne le publiez pas.",
    },
    en: {
      titre: "Share a document with a link",
      etapes: [
        "Open the document's page and choose a duration: 1, 7 or 30 days.",
        "Click [[app.coffre.creerLien]] and copy the link right away: it will not be shown again.",
        "To cut access early, click [[app.coffre.desactiver]].",
      ],
      note: "Anyone who has the link can open the document. Do not publish it.",
    },
  },
  {
    id: "espaces",
    theme: "compte",
    univers: TOUS,
    ecrans: [],
    lien: "/aujourdhui",
    motsCles: "plusieurs comptes changer entreprise association personnel séparer switch space",
    comptable: true,
    fr: {
      titre: "Passer d'un espace à l'autre",
      etapes: [
        "Cliquez sur le nom de votre espace, en haut du menu, pour voir vos autres espaces ou en créer un.",
        "Chaque espace garde ses propres données : rien ne passe de l'un à l'autre, et vos collaborateurs ne voient que celui où vous les avez invités.",
      ],
    },
    en: {
      titre: "Switch between spaces",
      etapes: [
        "Click your space's name at the top of the menu to see your other spaces or create one.",
        "Each space keeps its own data: nothing moves from one to another, and your collaborators only see the one you invited them to.",
      ],
    },
  },
  {
    id: "roles",
    theme: "compte",
    univers: ["association"],
    ecrans: ["/equipe"],
    lien: "/equipe",
    motsCles: "trésorier secrétaire droit accès bureau role permission",
    proprietaire: true,
    fr: {
      titre: "Choisir le bon rôle pour chacun",
      etapes: [
        "[[app.equipe.roles.tresorier]] : cotisations, dons, budget, dépenses et rapport.",
        "[[app.equipe.roles.secretaire]] : membres, réunions et documents.",
        "[[app.equipe.roles.communication]] : réunions et annonces.",
        "[[app.equipe.roles.comptable]] : consultation des comptes, sans rien pouvoir modifier.",
      ],
      note: "Vous seul gérez l'équipe, les réglages et l'abonnement.",
    },
    en: {
      titre: "Choose the right role for each person",
      etapes: [
        "[[app.equipe.roles.tresorier]]: fees, donations, budget, expenses and report.",
        "[[app.equipe.roles.secretaire]]: members, meetings and documents.",
        "[[app.equipe.roles.communication]]: meetings and announcements.",
        "[[app.equipe.roles.comptable]]: views the accounts, without changing anything.",
      ],
      note: "Only you manage the team, settings and subscription.",
    },
  },
  {
    id: "double-authentification",
    theme: "compte",
    univers: TOUS,
    ecrans: ["/securite", "/entreprise"],
    lien: "/securite",
    motsCles: "sécurité mot de passe code téléphone protéger security password 2fa",
    comptable: true,
    fr: {
      titre: "Protéger mon compte avec un code",
      etapes: [
        "Installez une application d'authentification sur votre téléphone (Google Authenticator, par exemple).",
        "Ouvrez la page de sécurité, activez la double authentification et scannez le code affiché.",
        "Notez les codes de secours dans un endroit sûr : ils servent si vous perdez votre téléphone.",
      ],
    },
    en: {
      titre: "Protect my account with a code",
      etapes: [
        "Install an authenticator app on your phone (Google Authenticator, for example).",
        "Open the security page, turn on two-factor authentication and scan the code shown.",
        "Write the backup codes down somewhere safe: they are for when you lose your phone.",
      ],
    },
  },
  {
    id: "exporter-donnees",
    theme: "compte",
    univers: TOUS,
    ecrans: ["/entreprise"],
    lien: "/entreprise",
    motsCles: "sauvegarde récupérer quitter télécharger données rgpd backup leave export",
    proprietaire: true,
    fr: {
      titre: "Récupérer toutes mes données",
      etapes: [
        "Ouvrez les réglages de votre espace.",
        "Cliquez sur [[app.entreprise.donneesExporter]] : le fichier contient les données de l'espace et les fichiers joints.",
      ],
      note: "Ce fichier contient des informations confidentielles. Rangez-le en lieu sûr. Vos échanges avec l'assistance n'y figurent pas.",
    },
    en: {
      titre: "Get all my data back",
      etapes: [
        "Open your space's settings.",
        "Click [[app.entreprise.donneesExporter]]: the file contains the space's data and attached files.",
      ],
      note: "This file contains confidential information. Keep it safe. Your exchanges with support are not included.",
    },
  },
  {
    id: "integrations",
    theme: "compte",
    univers: ORGANISATIONS,
    ecrans: ["/integrations"],
    lien: "/integrations",
    motsCles: "api clé webhook logiciel relier connecter zapier développeur site internet integration connect key",
    proprietaire: true,
    fr: {
      titre: "Relier UniGest à un autre logiciel",
      etapes: [
        "Ouvrez [[shell.nav.integrations]] et donnez un nom à la clé, par exemple celui du logiciel.",
        "Gardez [[app.integrations.lecture]] si le logiciel doit seulement consulter vos données.",
        "Cliquez sur [[app.integrations.creerCle]] et copiez la clé tout de suite : elle ne s'affiche qu'une fois.",
        "Pour prévenir un outil quand un événement se produit, ajoutez son adresse sous [[app.integrations.webhooksTitre]], puis cliquez sur [[app.integrations.tester]].",
      ],
      note: "Une clé donne accès aux données de tout l'espace. Si elle a pu être vue par quelqu'un d'autre, cliquez sur « Révoquer » et créez-en une nouvelle.",
    },
    en: {
      titre: "Connect UniGest to another application",
      etapes: [
        "Open [[shell.nav.integrations]] and name the key, for example after the application.",
        "Keep [[app.integrations.lecture]] if the application only needs to view your data.",
        "Click [[app.integrations.creerCle]] and copy the key right away: it is shown only once.",
        "To notify a tool when something happens, add its address under [[app.integrations.webhooksTitre]], then click [[app.integrations.tester]].",
      ],
      note: "A key opens the data of the whole space. If someone else may have seen it, click “Revoke” and create a new one.",
    },
  },
];
