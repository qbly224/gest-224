# Fiche de benchmark - Module Arbre généalogique (UniGest Personnel)

Univers : Personnel. État actuel : arbre relié (parents/conjoints/
enfants/fratrie) avec diagramme visuel déjà construit
(`PersonneArbre`, `UnionConjugale`), photo par personne déjà supportée.

## Applications de référence

- **MyHeritage** / **Geneanet** / **FamilySearch** - références du
  secteur, bases collaboratives immenses, recherche d'archives
  historiques, export/import GEDCOM (format standard de la généalogie).

## Points forts de chaque application

- MyHeritage/Geneanet : le format d'échange **GEDCOM** est universel dans
  ce secteur - sans lui, un arbre construit dans UniGest reste enfermé
  dans l'app, impossible à importer ailleurs ou à récupérer depuis un
  export existant.
- FamilySearch : les suggestions de complétion ("date de naissance
  manquante pour cette personne") aident à garder l'arbre cohérent sans
  relecture manuelle systématique.

## Fonctionnalités à reprendre sous une forme originale

- **Export GEDCOM** (inspiré de tout le secteur) : permettre d'exporter
  l'arbre construit dans UniGest au format standard, pour le réutiliser
  ailleurs ou le sauvegarder indépendamment - fonctionnalité attendue par
  quiconque a déjà touché à la généalogie, pas un simple confort.
- **Suggestion de fiches incomplètes** (inspirée de FamilySearch, version
  simple) : signaler les personnes de l'arbre sans date de naissance ni
  photo, pour guider la complétion progressive plutôt que de laisser
  l'utilisateur deviner ce qui manque.

## Fonctionnalités manquantes chez les concurrents

- Les grandes plateformes (MyHeritage, Geneanet) sont pensées pour des
  arbres immenses et collaboratifs avec recherche d'archives payante -
  hors de portée et hors sujet pour un usage familial simple ; l'arbre
  UniGest reste délibérément privé et personnel, sans ambition
  collaborative ou de recherche historique.

## Améliorations possibles pour UniGest

- Export GEDCOM de l'arbre construit.
- Suggestion "fiches incomplètes" (sans date de naissance ni photo).

## Complexité technique

Moyenne pour l'export GEDCOM (format texte normé à générer correctement
à partir du graphe de personnes/unions déjà en base - complexité de
formatage, pas de nouvelle donnée). Faible pour la suggestion de fiches
incomplètes (filtre simple sur les champs déjà existants).

## Coût de développement et de maintenance

Faible à moyen. Aucune nouvelle dépendance pour un export GEDCOM texte
simple (pas besoin de bibliothèque dédiée pour un sous-ensemble du
format).

## Priorité de réalisation

Moyenne pour l'export GEDCOM (valeur de portabilité/sauvegarde réelle,
coût raisonnable). Basse pour la suggestion de fiches incomplètes (confort
d'usage, pas un manque critique).

## Éléments à intégrer dans les futures versions

1. Export GEDCOM de l'arbre.
2. Suggestion "fiches incomplètes" (date de naissance / photo
   manquantes).
