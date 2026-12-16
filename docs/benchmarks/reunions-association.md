# Fiche de benchmark - Module Réunions/Événements (UniGest Association)

Univers : Association. État actuel du module dans le code : réunions
(titre, date, lieu, compte-rendu publié aux participants inscrits),
participants (`Reunion`, `ParticipantReunion`), publication par email
(`publierCompteRendu`). Pas encore de billetterie ni de gestion dédiée
des bénévoles.

## Applications de référence

- **HelloAsso Billetterie** - création d'événement public, inscriptions
  et billetterie en ligne, paiement intégré, référence française pour les
  événements associatifs grand public.
- **Eventbrite** - gestion de capacité (places limitées), rappels
  automatiques aux inscrits avant l'événement, export de la liste de
  présence.
- **Doodle** / **Framadate** - sondage de disponibilité pour fixer une
  date de réunion qui convient au plus grand nombre, avant même de créer
  l'événement.
- **SignUpGenius** - répartition des bénévoles par créneau/tâche sur un
  événement (qui apporte quoi, qui tient quel poste).

## Points forts de chaque application

- HelloAsso/Eventbrite : l'inscription publique sans compte à créer
  maximise le nombre de réponses - la friction est le principal frein à
  la participation.
- Eventbrite : le rappel automatique 24-48h avant réduit fortement les
  absences de dernière minute, sans action du organisateur.
- Doodle/Framadate : fixer la date APRÈS avoir vu les disponibilités de
  tous évite les réunions à moitié vides faute de bon créneau.
- SignUpGenius : chacun voit immédiatement quels postes sont déjà pourvus
  et lesquels manquent encore de bénévoles - zéro coordination manuelle
  par téléphone/message.

## Fonctionnalités à reprendre sous une forme originale

- **Rappel automatique aux participants** (inspiré d'Eventbrite) : un
  email de rappel programmé (ex. 48h avant) aux participants inscrits à
  une réunion/un événement - réutilise l'infrastructure d'envoi déjà en
  place pour la publication du compte-rendu.
- **Répartition des bénévoles par poste** (inspiré de SignUpGenius, en
  version légère) : sur un événement, une liste de postes à pourvoir
  (accueil, buvette, rangement...) que les membres s'attribuent
  eux-mêmes - réutilise le modèle `ParticipantReunion` en lui ajoutant un
  rôle/poste optionnel plutôt qu'un nouveau modèle de billetterie.
- **Bilan après événement** (cité explicitement dans la demande
  initiale) : une fois la date de réunion passée, une suggestion "combien
  de participants, compte-rendu publié ?" récapitulative, dans le même
  esprit que les suggestions déjà existantes ailleurs dans UniGest.

## Fonctionnalités manquantes chez les concurrents

- Les plateformes de billetterie pures (HelloAsso, Eventbrite) ne relient
  pas l'événement à la trésorerie associative générale - UniGest a déjà
  Dons/Cotisations/Budget prévisionnel dans le même espace, donc une
  recette d'événement pourrait s'y intégrer nativement plutôt que de
  rester un chiffre isolé dans un outil de billetterie séparé.
- Les outils de sondage de date (Doodle) sont complètement déconnectés de
  la création de réunion elle-même - il faut recopier la date choisie à
  la main dans un deuxième outil.

## Améliorations possibles pour UniGest

- Rappel automatique programmé avant une réunion/un événement (réutilise
  `envoyerEmail`, même logique que `lib/relances.ts` mais déclenchée par
  job planifié sur la date de réunion plutôt que sur une échéance de
  facture).
- Postes de bénévoles optionnels sur un événement, avec auto-inscription
  des membres.
- Lien recette d'un événement payant ↔ ligne du budget prévisionnel
  association (même esprit que le lien suggéré pour les cotisations dans
  la fiche Membres).
- Sondage de disponibilité minimal (quelques dates proposées, les membres
  votent) avant la création définitive de la réunion - optionnel, pas
  obligatoire pour les réunions courantes de bureau.

## Complexité technique

Faible pour le rappel automatique (réutilise l'envoi d'email existant) et
le bilan après événement (calcul sur les données déjà en base). Moyenne
pour les postes de bénévoles (ajout de champs sur `ParticipantReunion`)
et le lien recette/budget. Le sondage de disponibilité est la pièce la
plus lourde (nouveau modèle, vote, UI dédiée) - à ne traiter qu'en
dernier.

## Coût de développement et de maintenance

Faible à moyen selon la fonctionnalité retenue. Le rappel automatique
ajoute un job planifié de plus à superviser (sur le modèle de
`app/api/cron/relances`). Pas de nouvelle dépendance externe.

## Priorité de réalisation

Haute pour le rappel automatique (valeur perçue forte : moins d'absences,
coût faible). Moyenne pour le bilan après événement et les postes de
bénévoles. Basse pour le sondage de disponibilité (confort, cas d'usage
plus rare).

## Éléments à intégrer dans les futures versions

1. Rappel automatique programmé avant une réunion/un événement.
2. Bilan récapitulatif après la tenue d'une réunion.
3. Postes de bénévoles optionnels avec auto-inscription.
4. Lien recette d'événement ↔ budget prévisionnel.
5. Sondage de disponibilité (en option, phase ultérieure).
