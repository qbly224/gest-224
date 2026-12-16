# Fiche de benchmark - Module Dons (UniGest Association)

Univers : Association. État actuel du module dans le code : suivi des
dons par donateur (texte libre) et montant, suggestions "donateurs à
relancer" et "écart annuel" déjà implémentées (`lib/suggestions-dons.ts`).

## Applications de référence

- **HelloAsso** - collecte de dons en ligne avec reçus fiscaux générés
  automatiquement et page de don publique.
- **Zeffy** - collecte de dons sans commission, avec suivi des donateurs
  récurrents.
- **Excel/Google Sheets** - toujours la référence la plus utilisée par les
  petites associations pour le suivi manuel des dons reçus hors ligne.

## Points forts de chaque application

- HelloAsso : le reçu fiscal (Cerfa 11580) généré automatiquement est ce
  qui fait gagner le plus de temps au trésorier bénévole - c'est une
  obligation légale récurrente, pas un confort.
- Zeffy : distinguer les donateurs récurrents des donateurs ponctuels
  permet de cibler différemment les relances (déjà esquissé par la
  suggestion "donateurs à relancer" actuelle, qui compare une année sur
  l'autre).
- Excel : aucune friction de saisie pour un don reçu en espèces ou par
  chèque lors d'un événement - UniGest doit rester aussi rapide à
  utiliser dans ce cas précis.

## Fonctionnalités à reprendre sous une forme originale

- **Reçu fiscal** (inspiré de HelloAsso) : pour les associations éligibles
  (loi du 1er août 2003 ou régime équivalent), générer un reçu de don
  (Cerfa 11580) à partir des informations déjà saisies (donateur,
  montant, date) - fonctionnalité à forte valeur perçue, obligation légale
  récurrente pour le trésorier.
- **Distinction donateur récurrent / ponctuel** (inspiré de Zeffy) :
  enrichir la suggestion existante en distinguant, parmi les donateurs à
  relancer, ceux qui ont donné plusieurs années de suite (fidèles à
  reconquérir en priorité) des donateurs ponctuels isolés.

## Fonctionnalités manquantes chez les concurrents

- Les plateformes de collecte en ligne (HelloAsso, Zeffy) sont pensées
  pour le don en ligne par carte - beaucoup de petites associations
  reçoivent surtout des dons en espèces/chèque lors d'événements, mal
  couverts par ces outils qui poussent vers leur propre module de
  paiement. UniGest, en restant un simple carnet de suivi, comble ce
  manque sans imposer de solution de paiement.

## Améliorations possibles pour UniGest

- Génération de reçu fiscal (Cerfa 11580) à partir d'un don enregistré,
  pour les associations éligibles (nécessite un champ "association
  éligible à la réduction fiscale" et les mentions légales requises -
  à cadrer avant développement, question juridique plus que technique).
- Distinguer dans la suggestion existante les donateurs fidèles
  (plusieurs années de suite) des donateurs ponctuels.

## Complexité technique

Moyenne pour le reçu fiscal (génération PDF avec les mentions légales
exactes exigées par l'administration fiscale, champs d'identification de
l'association et du donateur) - à vérifier si un générateur PDF est déjà
utilisé ailleurs dans UniGest (factures Entreprise) pour le réutiliser.
Faible pour la distinction donateur fidèle/ponctuel (calcul sur les
données déjà en base, même structure que la suggestion actuelle).

## Coût de développement et de maintenance

Moyen pour le reçu fiscal : au-delà du code, implique de vérifier et
maintenir la conformité du modèle de reçu avec la réglementation fiscale
en vigueur (risque si le formulaire change). Faible pour le reste.

## Priorité de réalisation

Haute pour le reçu fiscal si une part significative des associations
utilisatrices y sont éligibles (à vérifier auprès des utilisateurs avant
de l'engager, car la complexité réglementaire est le vrai coût, pas le
code). Basse pour la distinction donateur fidèle/ponctuel.

## Éléments à intégrer dans les futures versions

1. Génération de reçu fiscal (Cerfa 11580) - sous réserve de cadrage
   juridique préalable.
2. Distinction donateur fidèle / ponctuel dans la suggestion de relance.
