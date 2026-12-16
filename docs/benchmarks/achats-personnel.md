# Fiche de benchmark - Module Achats (UniGest Personnel)

Univers : Personnel. État actuel : fusionne liste de souhaits et
inventaire (`ObjetPersonnel`) - statut souhaité/acheté, prix, date
d'achat, fin de garantie optionnelle.

## Applications de référence

- **Amazon - Liste de souhaits** - simple liste à cocher, aucun suivi
  après achat.
- **Sortly** - inventaire du foyer avec suivi de garantie et valeur.
- Simple carnet/tableur - référence la plus répandue pour les listes de
  souhaits familiales.

## Points forts de chaque application

- Sortly : le rappel avant fin de garantie est la fonctionnalité la plus
  utile une fois l'objet acheté - UniGest a déjà le champ `finGarantie`
  en base mais aucune suggestion ne l'exploite encore.

## Fonctionnalités à reprendre sous une forme originale

- **Rappel de fin de garantie** (inspiré de Sortly) : suggestion
  déterministe "garantie bientôt expirée" pour les objets dont
  `finGarantie` approche, sur le même principe que les suggestions
  d'échéance déjà en place pour les Véhicules - le champ existe déjà, il
  manque seulement le calcul et l'affichage.

## Fonctionnalités manquantes chez les concurrents

- Rien d'identifié au-delà du rappel de garantie ; le module reste
  volontairement simple (liste de souhaits + inventaire fusionnés) et
  cela correspond bien à l'usage réel pour un particulier.

## Améliorations possibles pour UniGest

- Suggestion "garantie bientôt expirée" à partir du champ `finGarantie`
  déjà existant.

## Complexité technique

Faible : le champ existe déjà en base, il ne manque que le calcul de
suggestion (même mécanique que `lib/suggestions-vehicules.ts`).

## Coût de développement et de maintenance

Faible. Aucune nouvelle dépendance, aucune migration de schéma.

## Priorité de réalisation

Haute : coût très faible (le champ existe déjà), valeur perçue immédiate,
cohérent avec un pattern déjà éprouvé ailleurs dans UniGest.

## Éléments à intégrer dans les futures versions

1. Suggestion "garantie bientôt expirée" à partir de `finGarantie`.
