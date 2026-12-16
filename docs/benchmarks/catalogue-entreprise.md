# Fiche de benchmark - Module Catalogue (UniGest Entreprise)

Univers : Entreprise. État actuel du module dans le code : catalogue
d'articles/services réutilisables dans les documents commerciaux (devis,
factures...), suggestions "meilleur article" et "articles jamais vendus"
déjà implémentées (`lib/suggestions-entreprise.ts`).

## Applications de référence

- **Axonaut** / **Sellsy** - catalogue produits/services relié directement
  aux statistiques de vente par article.
- **Shopify** (par analogie, pour la logique catalogue même si orienté
  e-commerce) - alerte de stock bas, suggestions de produits associés.
- **Henrri** - catalogue simple pour auto-entrepreneurs/TPE, pensé pour
  aller vite à la création d'un devis.

## Points forts de chaque application

- Axonaut/Sellsy : relier chaque article à ses statistiques de vente (déjà
  fait côté UniGest avec "meilleur article"/"jamais vendus") aide à
  ajuster l'offre sans tableur externe.
- Shopify : l'alerte de stock bas anticipe une rupture avant qu'elle ne
  bloque une vente - pertinent pour UniGest si un article a une quantité
  en stock suivie (à vérifier si ce champ existe déjà).
- Henrri : la rapidité à ajouter un article depuis un devis en cours
  (plutôt que de devoir d'abord aller dans le catalogue) réduit la
  friction de saisie pour les très petites structures.

## Fonctionnalités à reprendre sous une forme originale

- **Création rapide depuis un devis** (inspiré de Henrri) : si ce n'est
  pas déjà le cas, permettre d'ajouter un nouvel article au catalogue
  directement depuis le formulaire de ligne d'un devis/facture, sans
  changer de page.
- **Alerte de stock bas** (inspiré de Shopify, en version simple) :
  uniquement si UniGest suit déjà une quantité en stock par article -
  sinon, ne pas ajouter de notion de stock juste pour cette alerte (le
  référentiel interdit d'ajouter une fonctionnalité seulement parce
  qu'un concurrent l'a).

## Fonctionnalités manquantes chez les concurrents

- Les suites complètes (Axonaut/Sellsy) noient souvent le catalogue dans
  une gestion de stock complexe (multi-dépôts, variantes) inutile pour
  l'artisan ou le prestataire de services qui n'a pas de stock physique à
  gérer - l'opportunité UniGest est de garder le catalogue simple pour ce
  cas très fréquent, et de n'ajouter le suivi de stock que pour les
  entreprises qui en ont réellement besoin.

## Améliorations possibles pour UniGest

- Vérifier si un champ "quantité en stock" existe déjà sur l'article ;
  si oui, ajouter une suggestion de stock bas sur le même modèle que les
  suggestions existantes (meilleur article / jamais vendu) ; si non, ne
  rien ajouter tant qu'aucun utilisateur n'a un besoin réel de suivi de
  stock.
- Ajout rapide d'un article au catalogue depuis la ligne d'un devis/d'une
  facture en cours de création.

## Complexité technique

Faible pour l'ajout rapide depuis un devis (UI uniquement, le catalogue
et les documents commerciaux existent déjà). Variable pour l'alerte de
stock bas : triviale si le champ quantité existe déjà, sinon nécessite une
décision de modèle de données plus large (mouvements de stock, pas
seulement un compteur) à ne pas prendre à la légère.

## Coût de développement et de maintenance

Faible pour l'ajout rapide. Potentiellement élevé pour un vrai suivi de
stock si ce n'est pas qu'un compteur simple (mouvements d'entrée/sortie,
rapprochement avec les ventes) - à ne construire que sur demande
explicite et avérée.

## Priorité de réalisation

Basse. Les suggestions actuelles (meilleur article, jamais vendu)
couvrent déjà le signal le plus utile pour la majorité des utilisateurs
qui n'ont pas de stock physique à gérer finement.

## Éléments à intégrer dans les futures versions

1. Ajout rapide d'un article au catalogue depuis un devis/une facture en
   cours.
2. Suggestion de stock bas - uniquement si un besoin réel de suivi de
   stock est exprimé par les utilisateurs (pas par anticipation).
