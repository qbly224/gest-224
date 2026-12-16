# Fiche de benchmark - Module Contacts (UniGest Personnel)

Univers : Personnel. État actuel : carnet de contacts privé
(`ContactPersonnel`) avec relation (famille/ami/collègue/connaissance),
email, téléphone, date d'anniversaire optionnelle.

## Applications de référence

- **Contacts natifs** (iOS/Android) / **Google Contacts** - référence
  universelle, synchronisation multi-appareil.
- **Clay** / **Dex** - "CRM personnel" avec rappels de contact régulier
  pour entretenir une relation.

## Points forts de chaque application

- Contacts natifs : disponibilité immédiate, aucune friction - UniGest ne
  cherche pas à remplacer le carnet du téléphone mais à le compléter avec
  du contexte relationnel.
- Clay/Dex : le rappel d'anniversaire est la fonctionnalité la plus citée
  comme utile dans ce type d'outil - le champ `dateAnniversaire` existe
  déjà en base mais aucune suggestion ne l'exploite encore.

## Fonctionnalités à reprendre sous une forme originale

- **Rappel d'anniversaire à venir** (inspiré de Clay/Dex) : suggestion
  déterministe des anniversaires des prochains jours, sur le même
  principe que les autres suggestions d'échéance déjà construites - le
  champ existe déjà, il manque seulement le calcul et l'affichage.
- **Lien avec l'arbre généalogique** : pour les contacts de type
  "famille", proposer un lien optionnel vers une personne déjà présente
  dans l'arbre généalogique plutôt que deux fiches dupliquées - à
  envisager seulement si cette duplication s'avère un vrai problème pour
  les utilisateurs.

## Fonctionnalités manquantes chez les concurrents

- Rien d'identifié au-delà du rappel d'anniversaire, qui est déjà le
  signal le plus demandé dans ce type d'outil.

## Améliorations possibles pour UniGest

- Suggestion "anniversaire dans les prochains jours" à partir du champ
  `dateAnniversaire` déjà existant.

## Complexité technique

Faible : le champ existe déjà en base, il ne manque que le calcul de
suggestion (même mécanique que les suggestions d'échéance déjà en place
ailleurs).

## Coût de développement et de maintenance

Faible. Aucune nouvelle dépendance, aucune migration de schéma.

## Priorité de réalisation

Haute : coût très faible (le champ existe déjà), valeur perçue
immédiate et très concrète (ne plus oublier un anniversaire proche).

## Éléments à intégrer dans les futures versions

1. Suggestion "anniversaire dans les prochains jours".
2. Lien optionnel contact famille ↔ personne de l'arbre généalogique (si
   besoin avéré).
