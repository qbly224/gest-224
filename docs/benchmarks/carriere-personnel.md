# Fiche de benchmark - Module Carrière (UniGest Personnel)

Univers : Personnel. État actuel : fusionne carrière et formation en une
timeline unique (`EtapeParcours` : emploi/formation/certification).

## Applications de référence

- **LinkedIn** (section expérience/formation du profil) - référence la
  plus connue, mais pensée pour être publique, pas pour un suivi privé.
- **Teal** / **Huntr** - trackers de recherche d'emploi, orientés
  candidatures plutôt qu'historique de carrière.

## Points forts de chaque application

- LinkedIn : la timeline chronologique emploi/formation est un format
  déjà familier à presque tous les utilisateurs - le modèle actuel suit
  déjà cette logique.
- Teal/Huntr : hors-sujet pour ce module (suivi de candidatures, pas de
  parcours passé), mais confirme que le suivi de carrière et la
  recherche d'emploi sont deux besoins distincts - à ne pas fusionner ici.

## Fonctionnalités à reprendre sous une forme originale

- **Export simple type CV** : générer un export texte/PDF basique de la
  timeline (titre, organisation, dates, description) pour disposer d'une
  base de CV à jour sans ressaisie - pas une mise en page CV complète,
  juste un export fidèle aux données déjà saisies.

## Fonctionnalités manquantes chez les concurrents

- Aucune des applications généralistes ne permet d'exporter directement
  un historique de carrière structuré vers un document utilisable - c'est
  l'opportunité la plus nette pour ce module.

## Améliorations possibles pour UniGest

- Export PDF/texte simple de la timeline carrière, dans l'ordre
  chronologique.

## Complexité technique

Faible à moyenne : génération de document à partir de données déjà en
base - à vérifier si un générateur PDF est déjà utilisé ailleurs dans
UniGest (factures Entreprise) pour le réutiliser plutôt que d'ajouter une
nouvelle dépendance.

## Coût de développement et de maintenance

Faible si un générateur PDF existant est réutilisé.

## Priorité de réalisation

Basse : fonctionnalité utile mais non critique ; le module répond déjà à
son objectif premier de suivi chronologique.

## Éléments à intégrer dans les futures versions

1. Export simple type CV de la timeline carrière.
