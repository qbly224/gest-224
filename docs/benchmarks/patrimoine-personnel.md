# Fiche de benchmark - Module Patrimoine (UniGest Personnel)

Univers : Personnel. État actuel : actifs patrimoniaux
(`ActifPatrimonial`, type épargne/autre, valeur actuelle) avec historique
de valeur dans le temps (`ValeurHistoriquePatrimoine`) - pas encore de
graphique d'évolution affiché, données déjà présentes en base.

## Applications de référence

- **Finary** - patrimoine global (banque, bourse, crypto, immobilier),
  graphique d'évolution, agrégation automatique via connecteurs bancaires.
- **Empower (ex-Personal Capital)** - vision patrimoine + retraite.
- Simple tableur - référence la plus répandue pour un suivi manuel,
  souvent abandonné car fastidieux à tenir à jour.

## Points forts de chaque application

- Finary/Empower : le graphique d'évolution de la valeur totale dans le
  temps est ce qui rend le suivi patrimonial gratifiant - UniGest a déjà
  la donnée historique nécessaire (`ValeurHistoriquePatrimoine`) mais pas
  encore la visualisation.
- Le principal abandon constaté avec un tableur manuel est l'oubli de
  mise à jour régulière - un rappel périodique peut y remédier sans
  nécessiter de connexion bancaire automatique (hors de portée d'une v1,
  question de sécurité/coût importante).

## Fonctionnalités à reprendre sous une forme originale

- **Graphique d'évolution du patrimoine total** (inspiré de
  Finary/Empower) : à partir de l'historique déjà stocké, afficher une
  courbe de la valeur totale dans le temps - complète naturellement les
  mini-graphiques déjà utilisés ailleurs dans l'app
  (`components/dashboard/mini-charts.tsx`).
- **Rappel de mise à jour périodique** : suggestion "valeur non mise à
  jour depuis plusieurs mois" pour un actif, sur le même principe que
  d'autres suggestions de rappel déjà construites.

## Fonctionnalités manquantes chez les concurrents

- L'agrégation automatique via connecteurs bancaires (Finary) implique un
  partage d'identifiants bancaires avec un tiers - un choix délibérément
  évité par UniGest (cf. philosophie de simplicité et de confidentialité
  du référentiel) ; la saisie manuelle assumée reste le bon compromis
  pour ce public.

## Améliorations possibles pour UniGest

- Graphique d'évolution de la valeur totale du patrimoine, à partir des
  données historiques déjà stockées.
- Suggestion "valeur non mise à jour depuis longtemps" par actif.

## Complexité technique

Faible : les données existent déjà, il s'agit d'une agrégation et d'une
visualisation en lecture (réutiliser les composants de mini-graphiques
déjà présents dans l'app).

## Coût de développement et de maintenance

Faible. Aucune nouvelle dépendance si les composants de graphique
existants sont réutilisés.

## Priorité de réalisation

Moyenne à haute pour le graphique d'évolution : la donnée existe déjà
sans être exploitée, c'est le gain le plus visible pour l'effort le plus
faible de toute cette fiche.

## Éléments à intégrer dans les futures versions

1. Graphique d'évolution de la valeur totale du patrimoine.
2. Suggestion "valeur non mise à jour depuis longtemps" par actif.
