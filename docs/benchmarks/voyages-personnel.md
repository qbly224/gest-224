# Fiche de benchmark - Module Voyages (UniGest Personnel)

Univers : Personnel. État actuel : fiche voyage (destination, dates,
budget, statut) - `VoyagePersonnel`, pas d'itinéraire détaillé ni de
réservations.

## Applications de référence

- **TripIt** - agrège automatiquement les réservations (vols, hôtels) par
  email - complexe à reproduire, nécessite une intégration email.
- **Wanderlog** - itinéraire jour par jour avec budget suivi par poste.
- Simple tableur - référence la plus utilisée pour suivre un budget de
  voyage par les voyageurs occasionnels.

## Points forts de chaque application

- Wanderlog : comparer le budget prévu au budget réellement dépensé
  pendant le voyage est la fonctionnalité la plus utile, et UniGest a
  déjà les deux briques nécessaires (`budget` sur le voyage, dépenses
  catégorisables) sans les relier encore.
- TripIt : l'agrégation automatique des réservations est puissante mais
  nécessite une intégration email/PDF hors de portée d'une v1.

## Fonctionnalités à reprendre sous une forme originale

- **Budget prévu vs dépensé** (inspiré de Wanderlog) : lier un voyage aux
  dépenses de la même période (ou catégorisées "Voyage"), pour comparer
  le `budget` déjà saisi au total réellement dépensé - sur le même
  principe que les comparaisons prévu/réalisé déjà construites ailleurs
  (Finances personnelles, Trésorerie association).
- **Compte à rebours avant départ** : afficher simplement le nombre de
  jours avant `dateDebut` sur la liste des voyages à venir.

## Fonctionnalités manquantes chez les concurrents

- Rien de spécifique au-delà de ce qui précède ; l'agrégation automatique
  de réservations (TripIt) est hors de portée raisonnable pour une v1 et
  n'est pas identifiée comme un manque du marché que UniGest devrait
  combler en priorité.

## Améliorations possibles pour UniGest

- Comparaison budget prévu vs dépenses liées (par catégorie "Voyage" ou
  par période de dates), affichée sur la fiche voyage.
- Compte à rebours avant départ sur la liste des voyages.

## Complexité technique

Faible pour les deux : agrégation en lecture de données déjà en base, pas
de nouvelle relation stricte requise (un filtre par dates suffit).

## Coût de développement et de maintenance

Faible.

## Priorité de réalisation

Moyenne : la comparaison budget prévu/dépensé est le signal le plus
utile et cohérent avec les patterns déjà établis dans d'autres modules.

## Éléments à intégrer dans les futures versions

1. Comparaison budget prévu vs dépenses liées sur la fiche voyage.
2. Compte à rebours avant départ.
