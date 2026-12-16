# Fiche de benchmark - Module Trésorerie et comptabilité (UniGest Association)

Univers : Association. État actuel du module dans le code : budget
prévisionnel par catégorie et par année (`LigneBudget`, recette/dépense),
comparé au réalisé (cotisations + dons pour les recettes, `Depense` pour
les dépenses) dans le rapport financier (`app/(app)/budget/`,
`app/(app)/rapport/`).

## Applications de référence

- **Compta Asso** / modules comptabilité d'**AssoConnect** -
  comptabilité en partie simple adaptée aux obligations associatives
  (pas de plan comptable d'entreprise complet), édition de bilan simplifié
  pour l'assemblée générale.
- **Wedoogift**/**Tiime** (comptabilité TPE, par analogie) - réconciliation
  automatique entre les mouvements bancaires et les lignes comptables.
- **Excel/Google Sheets** (toujours la référence la plus utilisée en
  pratique dans les petites associations) - flexibilité totale, mais
  aucune suggestion, aucune alerte, tout repose sur la rigueur du
  trésorier.

## Points forts de chaque application

- Compta Asso/AssoConnect : le bilan simplifié prêt à présenter en
  assemblée générale évite au trésorier bénévole de reconstruire un
  rapport à la main chaque année.
- Tiime (par analogie) : rapprocher automatiquement ce qui a été
  réellement encaissé/dépensé de ce qui était prévu réduit le travail de
  vérification manuelle en fin d'exercice.
- Excel : zéro courbe d'apprentissage, le trésorier bénévole (souvent non
  comptable) reste maître de la structure - UniGest doit rester au moins
  aussi simple à comprendre, sinon le trésorier reviendra à son tableur.

## Fonctionnalités à reprendre sous une forme originale

- **Bilan simplifié pour l'assemblée générale** (inspiré de
  Compta Asso/AssoConnect) : un export/une vue imprimable du rapport
  financier déjà calculé (prévu vs réalisé par catégorie), prêt à montrer
  en AG sans reformatage - le calcul existe déjà, il manque la mise en
  forme "présentable".
- **Suggestion d'écart budgétaire** (inspiré de la réconciliation
  automatique, en version déterministe) : sur le tableau de bord
  association, signaler les catégories du budget prévisionnel dont le
  réalisé dépasse déjà le prévu à mi-année (ou dont le réalisé est très
  en-dessous, signe d'une recette moins bonne que prévu) - même logique
  que la suggestion de dépassement déjà construite côté Finances
  personnelles (`lib/comptabilite/agregats-personnels.ts`), appliquée ici
  au budget prévisionnel association plutôt qu'à une moyenne glissante.
- **Modèle de budget prévisionnel** (inspiré du principe des "modèles" déjà
  utilisé ailleurs dans UniGest - Taches, Objectifs, Sport) : proposer un
  jeu de catégories de départ (cotisations, dons, subventions, location de
  salle, assurance...) à la création du budget de l'année, plutôt qu'une
  grille vide à remplir de zéro.

## Fonctionnalités manquantes chez les concurrents

- Les suites associatives complètes (AssoConnect) sont souvent plus
  denses que ce dont a besoin une petite association (quelques dizaines
  de membres) - l'opportunité UniGest est de garder le niveau de service
  "bilan présentable" sans la complexité d'un vrai plan comptable.
- Excel ne propose jamais de suggestion ni d'alerte - c'est justement ce
  que les suggestions déjà construites ailleurs dans UniGest (modèle
  "pertinent, non envahissant, qui explique pourquoi") peuvent apporter
  ici sans effort de saisie supplémentaire pour le trésorier.

## Améliorations possibles pour UniGest

- Vue/export "bilan simplifié" prête pour l'assemblée générale, à partir
  des données déjà calculées dans le rapport financier existant.
- Suggestion d'écart budgétaire (catégorie en dépassement ou en
  sous-réalisation) sur le tableau de bord association, aux côtés des
  suggestions cotisations/dons déjà en place.
- Modèle de catégories de budget prévisionnel au démarrage (bouton
  "Partir d'un modèle", comme pour Tâches/Objectifs/Sport).

## Complexité technique

Faible pour la suggestion d'écart budgétaire (calcul sur des données déjà
en base, même structure que les suggestions existantes) et le modèle de
catégories de départ (bulk `createMany`, pattern déjà éprouvé). Moyenne
pour le bilan simplifié imprimable (mise en page dédiée, éventuellement
export PDF - à vérifier si un générateur PDF est déjà utilisé ailleurs
dans UniGest Entreprise pour les factures, auquel cas le réutiliser).

## Coût de développement et de maintenance

Faible. Aucune nouvelle dépendance si le bilan reste une vue HTML/export
simple ; coût additionnel seulement si un export PDF dédié est choisi et
qu'aucun générateur PDF n'est déjà en place pour le réutiliser.

## Priorité de réalisation

Haute pour la suggestion d'écart budgétaire (cohérente avec tout ce qui a
déjà été construit, coût très faible, valeur perçue forte pour un
trésorier bénévole). Moyenne pour le modèle de catégories de départ et le
bilan simplifié.

## Éléments à intégrer dans les futures versions

1. Suggestion d'écart budgétaire (dépassement/sous-réalisation par
   catégorie) sur le tableau de bord association.
2. Modèle de catégories de budget prévisionnel au démarrage.
3. Vue/export "bilan simplifié" pour l'assemblée générale.
