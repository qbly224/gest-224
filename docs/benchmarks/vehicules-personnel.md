# Fiche de benchmark - Module Véhicules (UniGest Personnel)

Univers : Personnel. État actuel du module dans le code : fiche véhicule
avec documents associés (assurance, contrôle technique...),
suggestions "documents à mettre à jour / action requise" déjà
implémentées (`lib/suggestions-vehicules.ts`).

## Applications de référence

- **Drivvo** / **Fuelio** - carnet d'entretien, suivi de consommation et
  rappels d'échéances (assurance, contrôle technique, vidange).
- **myCarfax** - historique d'entretien et rappels basés sur le
  kilométrage autant que sur la date.
- Carnet d'entretien papier du constructeur (toujours la référence la
  plus répandue en pratique) - fiable mais jamais proactif.

## Points forts de chaque application

- Drivvo/Fuelio : le rappel d'entretien basé sur le kilométrage (pas
  seulement la date) anticipe un besoin que la seule échéance calendaire
  ne détecte pas (ex. vidange tous les 10 000 km).
- myCarfax : centraliser l'historique complet du véhicule évite de
  perdre la trace d'une réparation lors d'une revente.
- Carnet papier : aucune complexité, le propriétaire sait toujours où
  chercher l'information - UniGest doit rester aussi simple à consulter.

## Fonctionnalités à reprendre sous une forme originale

- **Rappel basé sur le kilométrage** (inspiré de Drivvo/Fuelio) : en plus
  des échéances documentaires déjà suivies (dates), ajouter un
  kilométrage optionnel au véhicule et un seuil d'entretien, pour une
  suggestion "entretien à prévoir" complémentaire à celles déjà en place.
- **Historique centralisé** (inspiré de myCarfax) : les documents du
  véhicule jouent déjà ce rôle - s'assurer que la fiche véhicule reste le
  point d'entrée unique avant d'envisager une fonctionnalité "historique"
  séparée et redondante.

## Fonctionnalités manquantes chez les concurrents

- Les applications dédiées auto ne relient jamais le coût d'entretien aux
  finances personnelles globales - UniGest peut le faire nativement si une
  dépense est catégorisée "Véhicule" (lien déjà possible via la catégorie
  de dépense existante, à mettre en avant plutôt qu'à reconstruire).

## Améliorations possibles pour UniGest

- Champ kilométrage optionnel sur la fiche véhicule + seuil d'entretien,
  pour une suggestion "entretien à prévoir" basée sur le kilométrage en
  complément des échéances documentaires actuelles.
- Mettre en avant, sur la fiche véhicule, le total des dépenses de
  catégorie "Véhicule" liées (simple filtre d'affichage, aucune nouvelle
  donnée à stocker).

## Complexité technique

Faible : le lien dépenses↔véhicule par catégorie est un simple filtre
d'affichage (aucune nouvelle relation en base) ; le suivi kilométrique
demande un champ supplémentaire et une saisie manuelle par l'utilisateur
(pas d'intégration constructeur/OBD envisagée pour une v1).

## Coût de développement et de maintenance

Faible. Aucune nouvelle dépendance.

## Priorité de réalisation

Basse : les suggestions documentaires actuelles couvrent le besoin le
plus critique (ne pas rouler avec une assurance ou un contrôle technique
expiré) ; le suivi kilométrique est un confort additionnel, pas un
manque urgent.

## Éléments à intégrer dans les futures versions

1. Champ kilométrage optionnel + suggestion d'entretien basée sur le
   kilométrage.
2. Affichage du total des dépenses "Véhicule" liées sur la fiche.
