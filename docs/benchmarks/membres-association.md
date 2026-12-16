# Fiche de benchmark - Module Membres/Cotisations (UniGest Association)

Univers : Association. État actuel du module dans le code : fiches
membres, suivi des cotisations par période (texte libre), suggestions de
membres non renouvelés et d'écart de cotisations par rapport à l'an
dernier (`lib/suggestions-association.ts`, `app/(app)/membres/`,
`app/(app)/cotisations/`).

## Applications de référence

- **HelloAsso** - plateforme de collecte (adhésions, billetterie, dons) en
  ligne, très utilisée par les associations françaises ; référence pour le
  parcours d'adhésion en ligne sans friction (paiement intégré, pas de
  compte requis côté adhérent).
- **AssoConnect** - gestion associative complète : membres, cotisations,
  comptabilité, communication, avec renouvellements automatiques et
  relances programmées.
- **Noethys** - référence française pour la gestion multi-activités
  (plusieurs adhésions/tarifs par membre, familles), utilisée par les
  associations avec des structures de cotisation complexes.

## Points forts de chaque application

- HelloAsso : l'adhérent paie et s'inscrit en 2 minutes depuis un lien
  public, sans créer de compte - la friction est quasi nulle côté
  adhérent, ce qui maximise le taux de renouvellement.
- AssoConnect : les relances de renouvellement partent automatiquement à
  une date paramétrée (J-30, J-7...), le trésorier n'a rien à surveiller
  manuellement.
- Noethys : gère nativement le cas "une famille, plusieurs membres,
  plusieurs tarifs" (adulte/enfant, plusieurs activités par personne) -
  important pour les associations sportives/culturelles multi-activités.

## Fonctionnalités à reprendre sous une forme originale

- **Lien d'adhésion public** (inspiré de HelloAsso) : une page publique
  avec un lien à partager, où un futur membre remplit ses informations ;
  la demande atterrit en attente de validation côté association plutôt
  que de forcer la saisie manuelle de chaque nouveau membre par le
  trésorier/secrétaire.
- **Rappel de renouvellement programmé** (inspiré d'AssoConnect, en
  cohérence avec la suggestion "membres non renouvelés" déjà en place) :
  transformer la suggestion passive actuelle en rappel qui propose un
  bouton d'envoi d'e-mail de relance au membre concerné, avec validation
  explicite (cf. règle "actions sensibles" du référentiel) plutôt qu'un
  envoi automatique.
- **Tarifs multiples par catégorie de membre** (inspiré de Noethys, en
  version simplifiée) : un barème de cotisation par catégorie (adulte,
  enfant, étudiant) au lieu d'un montant saisi librement à chaque fois -
  réduit les erreurs de saisie et facilite la suggestion d'écart d'une
  année sur l'autre (déjà implémentée) en la rendant plus précise.

## Fonctionnalités manquantes chez les concurrents

- Les suites associatives complètes (AssoConnect, Noethys) sont souvent
  denses et payantes dès un certain nombre de membres - l'opportunité
  UniGest est de garder le même niveau de service (adhésion, relance,
  suivi) dans un espace déjà partagé avec le reste de la vie de
  l'association (réunions, dons, annonces), sans add-on séparé à payer.
- Peu d'entre elles relient nativement la cotisation à la trésorerie
  prévisionnelle de l'association (budget annuel) - UniGest a déjà un
  budget prévisionnel (module Budget association) qui pourrait absorber
  automatiquement le prévisionnel de cotisations attendues.

## Améliorations possibles pour UniGest

- Page d'adhésion publique minimale (formulaire + paiement si Stripe déjà
  intégré pour les paiements d'abonnement UniGest - à vérifier avant de
  choisir le prestataire de paiement des cotisations).
- Bouton d'envoi de relance directement depuis la suggestion "membres non
  renouvelés" existante.
- Barème de cotisation par catégorie de membre, réutilisé automatiquement
  à la création d'une cotisation.
- Alimenter automatiquement la ligne "cotisations attendues" du budget
  prévisionnel à partir du nombre de membres actifs × barème.

## Complexité technique

Moyenne. Le barème par catégorie et le lien budget/cotisations
réutilisent des modèles existants (Membre, Cotisation, budget
prévisionnel). La page d'adhésion publique et le paiement en ligne
demandent une route publique non authentifiée et une intégration de
paiement (à examiner selon ce qui existe déjà pour les abonnements
UniGest eux-mêmes).

## Coût de développement et de maintenance

Moyen. La page d'adhésion publique introduit une nouvelle surface
publique à sécuriser (anti-spam, validation) et, si paiement en ligne,
une dépendance supplémentaire sur un prestataire de paiement déjà
utilisé ailleurs dans le produit plutôt qu'un nouveau.

## Priorité de réalisation

Haute pour le bouton de relance direct (cohérent avec ce qui existe déjà,
forte valeur perçue, coût faible). Moyenne pour le barème par catégorie et
le lien budget/cotisations. Basse pour la page d'adhésion publique avec
paiement (valeur forte mais coût et risque plus élevés - à ne traiter
qu'après validation du besoin réel auprès des utilisateurs association).

## Éléments à intégrer dans les futures versions

1. Bouton "Envoyer la relance" sur la suggestion de renouvellement.
2. Barème de cotisation par catégorie de membre.
3. Ligne "cotisations attendues" automatique dans le budget prévisionnel.
4. Page d'adhésion publique (avec ou sans paiement en ligne, à trancher
   séparément).
