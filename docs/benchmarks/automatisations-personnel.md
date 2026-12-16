# Fiche de benchmark - Module Automatisations (UniGest Personnel)

Univers : Personnel. État actuel : règles SI/ALORS simples
(`AutomatisationPersonnelle`), déclencheurs limités (échéance
tâche/objectif, assurance/contrôle technique véhicule, départ voyage),
une seule action possible (email de rappel), exécution quotidienne via
cron (`app/api/cron/automatisations`).

## Applications de référence

- **IFTTT** / **Zapier** - automatisations généralistes multi-services,
  très large catalogue de déclencheurs/actions.
- **Apple Raccourcis (Shortcuts) - Automatisations** - déclencheurs liés
  à l'appareil/l'heure/le lieu, exécution locale.

## Points forts de chaque application

- IFTTT/Zapier : le catalogue large de déclencheurs est ce qui rend
  l'outil utile dans des contextes très variés - pour UniGest, l'enjeu
  n'est pas d'égaler ce catalogue mais d'ajouter des déclencheurs déjà
  pertinents pour les modules existants (ex. garantie bientôt expirée,
  arrosage de plante).
- Apple Raccourcis : la visibilité de l'historique d'exécution (ce qui
  s'est déclenché et quand) rassure l'utilisateur que l'automatisation
  fonctionne réellement.

## Fonctionnalités à reprendre sous une forme originale

- **Étendre les déclencheurs disponibles** aux échéances déjà suivies
  ailleurs (garantie d'un achat, arrosage d'une plante, document bientôt
  expiré) à mesure que ces champs/suggestions existent - chaque nouveau
  déclencheur réutilise une donnée déjà en base, jamais une nouvelle
  collecte.
- **Historique d'exécution visible** (inspiré d'Apple Raccourcis) : une
  simple liste des dernières exécutions d'une règle, pour que
  l'utilisateur sache qu'elle fonctionne - actuellement l'exécution est
  invisible une fois programmée.

## Fonctionnalités manquantes chez les concurrents

- Rien à combler côté marché : la stratégie actuelle (peu de
  déclencheurs mais bien intégrés aux modules existants) est la bonne
  approche pour éviter l'explosion de complexité qu'IFTTT/Zapier
  assument pour un usage professionnel plus large.

## Améliorations possibles pour UniGest

- Ajouter des déclencheurs pour les nouvelles échéances suivies ailleurs
  (garantie, arrosage, document), au fur et à mesure de leur
  implémentation.
- Historique d'exécution par règle (liste des derniers envois).

## Complexité technique

Faible pour chaque nouveau déclencheur une fois la donnée/suggestion
source déjà en place. Faible pour l'historique (table de log simple,
affichage en lecture seule).

## Coût de développement et de maintenance

Faible à moyen : chaque déclencheur ajouté doit rester cohérent avec le
job planifié existant (`lib/automatisations/executer.ts`) - coût
incrémental maîtrisé si l'exécuteur reste bien structuré.

## Priorité de réalisation

Basse à moyenne : l'historique d'exécution est le gain de confiance le
plus immédiat ; l'extension des déclencheurs doit suivre naturellement
l'avancement des autres modules plutôt que les anticiper.

## Éléments à intégrer dans les futures versions

1. Historique d'exécution visible par règle.
2. Nouveaux déclencheurs au fil de l'implémentation des suggestions dans
   les autres modules (garantie, arrosage, document).
