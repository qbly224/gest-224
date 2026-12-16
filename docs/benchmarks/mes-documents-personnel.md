# Fiche de benchmark - Module Mes documents (UniGest Personnel)

Univers : Personnel. État actuel : coffre documentaire par catégorie
(identité, santé, finance, logement, véhicule, autre), fichier stocké en
base (`DocumentPersonnel`), lien déjà utilisé par le module Succession
(`BienSuccession.documentPersonnelId`).

## Applications de référence

- **Google Drive** / **iCloud Drive** - stockage générique, aucune notion
  de validité/expiration.
- **CoffreFort numérique** (type Digiposte, Coffreo) - pensé pour les
  documents administratifs avec rappels d'expiration.
- Classeur papier à la maison - toujours la référence la plus répandue,
  fiable mais jamais proactif.

## Points forts de chaque application

- Google Drive/iCloud : accès universel multi-appareil, recherche dans le
  nom de fichier.
- CoffreFort numérique : le rappel avant expiration (carte d'identité,
  passeport, titre de séjour) est la fonctionnalité la plus demandée dans
  ce type d'outil - évite une démarche de renouvellement faite dans
  l'urgence.
- Classeur papier : aucune friction de consultation, mais aucune alerte -
  c'est précisément ce qu'un coffre numérique doit apporter en plus.

## Fonctionnalités à reprendre sous une forme originale

- **Date d'expiration optionnelle + rappel** (inspiré du coffre
  numérique) : ajouter un champ date d'expiration facultatif sur un
  document, et une suggestion "document à renouveler bientôt" sur le
  même principe que les échéances déjà suivies côté Véhicules.

## Fonctionnalités manquantes chez les concurrents

- Les coffres-forts numériques dédiés ne relient jamais un document à un
  autre module de la vie (ex. un bien de succession, une fiche véhicule)
  - UniGest le fait déjà pour la Succession ; étendre ce lien à d'autres
  modules (Véhicules, Logements) renforcerait l'avantage.

## Améliorations possibles pour UniGest

- Champ date d'expiration optionnel sur un document + suggestion de
  renouvellement (même mécanique que les suggestions Véhicules
  existantes).
- Lien optionnel document ↔ Véhicule/Logement, sur le modèle du lien déjà
  existant avec Succession.

## Complexité technique

Faible : un champ supplémentaire et une suggestion calculée sur le même
principe que les suggestions déjà construites ailleurs (comparaison de
date à une échéance).

## Coût de développement et de maintenance

Faible. Aucune nouvelle dépendance.

## Priorité de réalisation

Moyenne à haute : le rappel d'expiration est le signal le plus
directement utile de toute la fiche, à coût très faible, cohérent avec ce
qui existe déjà côté Véhicules.

## Éléments à intégrer dans les futures versions

1. Date d'expiration optionnelle + suggestion de renouvellement.
2. Lien optionnel document ↔ Véhicule/Logement.
