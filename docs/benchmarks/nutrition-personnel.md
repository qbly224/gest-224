# Fiche de benchmark - Module Nutrition et alimentation (UniGest Personnel)

Univers : Personnel. Module cité explicitement dans la demande initiale
("Nutrition et alimentation") mais **pas encore construit** dans le code
à ce jour - cette fiche sert de base de conception avant la première
implémentation, conformément au principe "penser à la vision complète dès
le départ, construire progressivement".

## Applications de référence

- **Mealime** / **Yuka (partie repas)** - suggestions de menus
  hebdomadaires et liste de courses générée automatiquement à partir du
  menu choisi.
- **SuperCook** / **Marmiton "Mes placards"** - recette proposée à partir
  des ingrédients déjà disponibles, pour limiter le gaspillage plutôt que
  d'imposer une liste de courses complète.
- **MyFitnessPal** - suivi nutritionnel (calories, macros) par repas
  journalisé, très complet mais orienté objectif sportif/poids plutôt
  qu'organisation familiale.
- **Cookpad** - recettes partagées et adaptées par portions, référence
  pour l'ajustement automatique des quantités selon le nombre de
  personnes.

## Points forts de chaque application

- Mealime : le plan de la semaine + la liste de courses qui en découle
  automatiquement évitent la double saisie (choisir les repas, puis
  recopier les ingrédients à acheter).
- SuperCook : partir de ce qu'on a déjà réduit le gaspillage et la charge
  mentale du "qu'est-ce qu'on mange ce soir" sans solliciter encore les
  courses.
- MyFitnessPal : la journalisation réaliste (même approximative) donne
  une vision objective, utile pour qui veut suivre un objectif
  nutritionnel précis - mais demande un effort de saisie que tous les
  foyers n'ont pas besoin de fournir.
- Cookpad : ajuster une recette au nombre de convives sans recalcul manuel
  est un petit détail qui change beaucoup l'usage réel au quotidien.

## Fonctionnalités à reprendre sous une forme originale

- **Plan de repas hebdomadaire simple** (inspiré de Mealime, en version
  légère) : une grille semaine (7 jours × repas), avec un bouton qui
  génère une liste de courses à partir des repas planifiés - pas de base
  de recettes à maintenir par UniGest au départ, l'utilisateur saisit ses
  propres repas/ingrédients (cohérent avec l'esprit "léger" d'UniGest,
  pas une base de données culinaire à gérer).
- **Gestion des repas familiaux** (cité explicitement dans la demande
  initiale) : un plan de repas par foyer plutôt que par personne,
  cohérent avec le reste d'UniGest Personnel qui gère déjà un espace par
  foyer.
- **Liste de courses automatique** : agrégation simple des ingrédients
  saisis sur la semaine, dédupliqués par nom - pas de reconnaissance
  d'unités complexe au départ (1 "tomates" par repas suffit, l'addition
  fine des quantités est un raffinement ultérieur).
- **Adaptation aux préférences alimentaires** (cité explicitement) : un
  tag simple par préférence (végétarien, sans gluten...) sur le profil du
  foyer, utilisé plus tard pour filtrer des suggestions de repas - pas
  de moteur de recommandation sophistiqué en v1.

## Fonctionnalités manquantes chez les concurrents

- Aucune des références ne relie le repas au budget "alimentation" du
  module Finances - UniGest a déjà les deux dans le même espace,
  permettant de comparer le coût réel des repas planifiés au budget
  "Alimentation" suivi par ailleurs.
- Peu d'entre elles pensent "foyer" plutôt qu'"individu" (MyFitnessPal
  est strictement individuel) - UniGest Personnel gère déjà la notion de
  foyer pour d'autres modules, un avantage direct ici.

## Améliorations possibles pour UniGest

- Plan de repas hebdomadaire + liste de courses générée, en v1 minimale
  (saisie libre, pas de base de recettes).
- Lien avec la catégorie "Alimentation" du budget personnel suggéré (cf.
  fiche Finances) pour comparer coût réel vs budget.
- Suivi nutritionnel optionnel très simple (pas de calcul de calories en
  v1 - complexité et sensibilité type "données de santé" à traiter avec
  précaution, cf. le traitement déjà prudent du module santé féminine
  chiffré et désactivé par défaut).

## Complexité technique

Moyenne pour la v1 (plan de repas + liste de courses, nouveau modèle de
données, pas d'intégration externe). Élevée si suivi nutritionnel
calorique détaillé (base de données d'aliments à maintenir ou API
tierce) - à repousser à une version ultérieure, pas un prérequis pour une
première version utile.

## Coût de développement et de maintenance

Moyen pour la v1 minimale (nouveau modèle, UI de planification). Élevé si
une base d'aliments/recettes externe est intégrée plus tard (licence ou
abonnement à une API nutritionnelle).

## Priorité de réalisation

Moyenne : module entièrement absent aujourd'hui, mais explicitement
demandé dès la liste initiale - à traiter après la consolidation des
actions à un clic déjà en cours sur les modules existants, pas avant.

## Éléments à intégrer dans les futures versions

1. Plan de repas hebdomadaire par foyer (v1, saisie libre).
2. Liste de courses générée automatiquement à partir du plan.
3. Préférences alimentaires du foyer (tag simple).
4. Lien repas ↔ budget "Alimentation".
5. Suivi nutritionnel détaillé (phase ultérieure, à traiter avec la même
   prudence que les données de santé).
