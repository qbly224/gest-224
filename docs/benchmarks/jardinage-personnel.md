# Fiche de benchmark - Module Jardinage (UniGest Personnel)

Univers : Personnel. État actuel : fiche plante (`PlantePersonnelle`)
avec espèce, emplacement, fréquence d'arrosage en jours, date du dernier
arrosage, date de dernière taille - tous les champs nécessaires à un
rappel d'arrosage sont déjà en base, mais aucune suggestion ne les
exploite encore.

## Applications de référence

- **Planta** - rappels d'arrosage personnalisés par plante, référence du
  secteur.
- **Flora Care** / **Vera** - identification d'espèce et conseils
  d'entretien, fonctionnalités plus avancées qu'une v1 ne nécessite.

## Points forts de chaque application

- Planta : le rappel d'arrosage est LA fonctionnalité qui fait la valeur
  de ce type d'application - sans lui, une fiche plante n'est qu'une
  liste statique sans utilité au quotidien.

## Fonctionnalités à reprendre sous une forme originale

- **Suggestion d'arrosage à venir** (inspirée de Planta) : calculer, à
  partir de `dernierArrosage` + `frequenceArrosageJours`, les plantes à
  arroser dans les prochains jours ou déjà en retard - même mécanique que
  les autres suggestions d'échéance déjà construites dans UniGest,
  aucune nouvelle donnée à ajouter, tous les champs existent déjà.

## Fonctionnalités manquantes chez les concurrents

- Rien à combler au-delà du rappel d'arrosage, qui est déjà le signal
  principal attendu de ce type de module.

## Améliorations possibles pour UniGest

- Suggestion "plante à arroser" (en retard ou dans les prochains jours),
  calculée à partir des champs déjà existants.

## Complexité technique

Faible : tous les champs nécessaires existent déjà en base, il ne manque
que le calcul de suggestion (même mécanique que
`lib/suggestions-vehicules.ts` ou `lib/suggestions-taches.ts`).

## Coût de développement et de maintenance

Faible. Aucune nouvelle dépendance, aucune migration de schéma.

## Priorité de réalisation

Haute : c'est, de toutes les fiches de ce lot, le cas où le coût est le
plus faible (toutes les données existent déjà, prêtes à l'emploi) pour
une fonctionnalité qui est la raison d'être même du module.

## Éléments à intégrer dans les futures versions

1. Suggestion "plante à arroser" (retard ou échéance proche).
