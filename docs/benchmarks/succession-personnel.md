# Fiche de benchmark - Module Succession (UniGest Personnel)

Univers : Personnel. État actuel : personnes de confiance
(`PersonneConfianceSuccession` : notaire, exécuteur testamentaire,
héritier, autre) et inventaire de biens importants
(`BienSuccession`, lien optionnel vers un document déjà déposé dans "Mes
documents"). Choix de conception explicite dans le schéma : aucun champ
de mot de passe/secret n'est prévu, par prudence.

## Applications de référence

- **Cocoon** / **Sauver** (France) - applications dédiées à
  l'organisation en cas de décès, souvent couplées à des services
  payants (obsèques, démarches administratives).
- Le notaire traditionnel - reste la référence légale incontournable ;
  UniGest ne remplace jamais cette démarche, il n'en facilite que la
  préparation documentaire.

## Points forts de chaque application

- Cocoon/Sauver : la checklist "démarches à accomplir en cas de décès"
  (banques, assurances, administrations) aide les proches dans un moment
  difficile - une information généraliste et non personnalisée, pas un
  conseil juridique.

## Fonctionnalités à reprendre sous une forme originale

- **Checklist informative générique** (inspirée de Cocoon/Sauver) : une
  simple liste statique des démarches habituelles en cas de décès
  (contenu éditorial, pas de donnée personnelle), affichée à titre
  informatif sur la page du module - jamais présentée comme un conseil
  juridique, toujours avec un renvoi vers un notaire pour les questions
  réelles (règle 6 du référentiel).
- **Suggestion "aucune personne de confiance renseignée"** : un rappel
  doux si le module a été ouvert mais qu'aucune personne de confiance n'a
  encore été ajoutée - cohérent avec l'esprit "module pensé dès le
  départ vers sa version complète" du référentiel.

## Fonctionnalités manquantes chez les concurrents

- Rien à combler qui remette en cause le choix de prudence déjà pris (pas
  de mot de passe/secret stocké) - c'est une limite assumée et cohérente
  avec le référentiel, pas un manque à corriger.

## Améliorations possibles pour UniGest

- Checklist informative générique (contenu éditorial statique, aucune
  donnée personnelle).
- Suggestion "aucune personne de confiance renseignée" si le module est
  vide après un certain temps d'usage du compte.

## Complexité technique

Faible pour les deux : contenu statique pour la checklist, suggestion
simple basée sur un compte à zéro.

## Coût de développement et de maintenance

Faible, sauf tenue à jour occasionnelle du contenu éditorial de la
checklist (démarches administratives qui peuvent évoluer).

## Priorité de réalisation

Basse : module déjà fonctionnel pour son objectif premier (inventaire +
contacts de confiance) ; la checklist est un complément informatif, pas
un manque critique.

## Éléments à intégrer dans les futures versions

1. Checklist informative générique des démarches en cas de décès.
2. Suggestion "aucune personne de confiance renseignée".
