# Fiche de benchmark - Module Logements (UniGest Personnel)

Univers : Personnel. État actuel : fiche logement simple (nom, type,
adresse, notes) - `LogementPersonnel`, pas de suivi de travaux/factures
dédié (les dépenses passent par /depenses, les documents par
/mes-documents).

## Applications de référence

- **HomeZada** - inventaire et suivi d'entretien de la maison.
- **Centris**/applications immobilières - plutôt pensées achat/vente,
  moins pertinentes pour le suivi au quotidien.
- Classeur "maison" papier - checklist d'entretien saisonnier tenue à la
  main par la plupart des gens.

## Points forts de chaque application

- HomeZada : la checklist d'entretien saisonnier (vérifier la chaudière
  avant l'hiver, nettoyer les gouttières...) transforme un logement en
  something à entretenir activement plutôt qu'une simple fiche statique.

## Fonctionnalités à reprendre sous une forme originale

- **Checklist d'entretien récurrent** (inspiré de HomeZada, en version
  minimale) : optionnellement, un lien du logement vers des tâches
  récurrentes déjà créées dans le module Tâches, plutôt qu'un système de
  checklist séparé à maintenir.
- **Mise en avant des dépenses liées** (même principe que pour les
  Véhicules) : afficher sur la fiche logement le total des dépenses de
  catégorie correspondante, en filtre d'affichage simple.

## Fonctionnalités manquantes chez les concurrents

- Rien de spécifique à combler : ce module reste volontairement simple
  par choix de conception (cf. commentaire du modèle dans le schéma), et
  les benchmarks ci-dessus confirment qu'un entretien fin (travaux,
  factures détaillées) est un besoin réel mais pas majoritaire pour un
  logement personnel.

## Améliorations possibles pour UniGest

- Afficher le total des dépenses liées (filtre d'affichage, aucune
  nouvelle donnée stockée) - même logique que pour les Véhicules.

## Complexité technique

Faible. Aucune nouvelle relation en base nécessaire.

## Coût de développement et de maintenance

Faible.

## Priorité de réalisation

Basse : le module répond à son objectif minimal ; l'affichage des
dépenses liées est un confort à ajouter en même temps que l'équivalent
pour les Véhicules plutôt qu'isolément.

## Éléments à intégrer dans les futures versions

1. Affichage du total des dépenses liées par catégorie.
