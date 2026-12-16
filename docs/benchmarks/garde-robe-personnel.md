# Fiche de benchmark - Module Garde-robe (UniGest Personnel)

Univers : Personnel. État actuel : inventaire de vêtements
(`VetementPersonnel` : catégorie haut/bas/chaussures/extérieur/
accessoire/autre, taille, couleur, notes).

## Applications de référence

- **Stylebook** / **Whering** - inventaire photo de la garde-robe avec
  suggestion de tenues et statistiques de port.
- **Pureple** - minimalisme vestimentaire, suivi du nombre d'articles.

## Points forts de chaque application

- Stylebook/Whering : la suggestion de tenue à partir des articles
  possédés est la fonctionnalité phare, mais demande une photo par
  article et un moteur de suggestion non trivial - hors de portée d'une
  v1 raisonnable.
- Pureple : le simple comptage par catégorie (combien de hauts, combien
  de chaussures) aide déjà à prendre conscience du volume possédé, sans
  complexité.

## Fonctionnalités à reprendre sous une forme originale

- **Compteur par catégorie** (inspiré de Pureple, déjà presque acquis) :
  afficher un total par catégorie sur la page du module - agrégation
  simple des données déjà en base.
- **Suggestion de tenue** (inspirée de Stylebook/Whering) : explicitement
  hors scope pour l'instant - nécessiterait des photos par article et un
  moteur de suggestion non déterministe, contraire à l'esprit "suggestions
  simples et explicables" du référentiel pour une v1.

## Fonctionnalités manquantes chez les concurrents

- Rien d'identifié comme manque de marché prioritaire ; ce module reste
  un inventaire volontairement simple, cohérent avec son usage réel
  attendu (savoir ce qu'on possède, pas composer une tenue).

## Améliorations possibles pour UniGest

- Compteur par catégorie sur la page du module (agrégation simple).

## Complexité technique

Faible pour le compteur. Élevée (et non recommandée pour une v1) pour
toute suggestion de tenue.

## Coût de développement et de maintenance

Faible pour le compteur.

## Priorité de réalisation

Basse : module déjà fonctionnel pour son usage principal (inventaire).

## Éléments à intégrer dans les futures versions

1. Compteur d'articles par catégorie.
