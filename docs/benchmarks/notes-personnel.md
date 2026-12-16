# Fiche de benchmark - Module Notes (UniGest Personnel)

Univers : Personnel. État actuel : note libre titre/contenu avec option
"épinglée" (`NotePersonnelle`), pas de carnets ni d'étiquettes.

## Applications de référence

- **Apple Notes** / **Google Keep** - simplicité, épingle, recherche
  plein texte.
- **Notion** - structuration poussée (bases de données, liens entre
  pages) mais complexe pour une simple note rapide.
- **Obsidian** - liens entre notes ("wiki perso"), public plus technique.

## Points forts de chaque application

- Apple Notes/Keep : zéro friction pour noter une idée en quelques
  secondes - c'est l'usage principal attendu ici, à ne jamais complexifier.
- Notion : les étiquettes/catégories permettent de retrouver une note
  ancienne dans un volume important.
- Obsidian : les liens entre notes (et vers d'autres objets) créent un
  réseau utile quand le volume grandit, mais demandent un effort de
  saisie que la plupart des utilisateurs ne font pas spontanément.

## Fonctionnalités à reprendre sous une forme originale

- **Étiquettes libres** (inspiré de Keep/Notion, en version minimale) :
  un champ texte libre optionnel plutôt qu'un système de carnets
  hiérarchique, pour rester dans l'esprit "note rapide" du module actuel.
- **Recherche plein texte** : si `/recherche` ne couvre pas encore les
  notes, l'y inclure - c'est la fonctionnalité la plus citée comme
  indispensable dans ce type d'application dès que le volume de notes
  dépasse une vingtaine d'entrées.

## Fonctionnalités manquantes chez les concurrents

- Aucune des applications généralistes ne relie une note aux autres
  modules de la vie déjà gérés ailleurs (une note liée à un objectif, un
  contact ou un voyage) - à n'envisager que si un besoin réel émerge,
  pour ne pas complexifier un module pensé pour rester simple.

## Améliorations possibles pour UniGest

- Vérifier/assurer que les notes sont indexées dans `/recherche`.
- Étiquette libre optionnelle sur une note, pour un filtrage simple côté
  liste.

## Complexité technique

Faible pour les deux : l'étiquette est un champ texte supplémentaire
filtrable, la recherche réutilise l'infrastructure déjà en place pour les
autres modules.

## Coût de développement et de maintenance

Faible. Aucune nouvelle dépendance.

## Priorité de réalisation

Basse : le module répond déjà bien à son usage principal (note rapide,
épinglage). À revisiter si le volume de notes des utilisateurs actifs
croît significativement.

## Éléments à intégrer dans les futures versions

1. Indexation des notes dans la recherche globale (si pas déjà fait).
2. Étiquette libre optionnelle par note.
