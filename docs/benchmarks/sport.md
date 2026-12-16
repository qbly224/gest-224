# Fiche de benchmark - Module Sport (UniGest Personnel)

Suit le gabarit défini dans `docs/referentiel-excellence-fonctionnelle.md`
(section 5). Univers : Personnel. État actuel du module dans le code :
journal de séances, générateur de programme (3 modèles figés), tendance
hebdomadaire et streak de séances (`lib/coaching/*`, `app/(app)/sport/`).

## Applications de référence

- **Strava** - journal d'activités, segments, défis, dimension sociale.
- **Nike Training Club** - séances guidées vidéo, programmes par objectif
  et par niveau, sans matériel requis.
- **Freeletics** - programme généré et réadapté selon la progression
  réelle de l'utilisateur (règles + IA côté serveur).
- **Fitbod** - musculation : choix automatique des exercices selon le
  matériel déclaré et l'historique de charge/fatigue par groupe musculaire.
- **Strong** - journal de musculation pur (séries/charges/répétitions),
  référence pour la simplicité de saisie.

## Points forts de chaque application

- Strava : la préférence pour une routine vient de la visibilité du
  "streak" et de la comparaison avec soi-même (records personnels).
  Mécanique de motivation simple et non punitive.
- Nike Training Club : le programme dit exactement quoi faire aujourd'hui,
  sans que l'utilisateur ait à décider - zéro friction au démarrage.
- Freeletics : le programme s'ajuste automatiquement (plus facile si deux
  séances manquées, plus dur si toutes complétées) - évite le découragement
  et la stagnation.
- Fitbod : filtre le programme par matériel réellement disponible
  (poids du corps, haltères, salle complète) - pertinent même sans salle.
- Strong : saisie d'une séance en moins de 30 secondes, aucune friction.

## Fonctionnalités à reprendre sous une forme originale

- **Matériel déclaré** (inspiré de Fitbod) : un champ "équipement
  disponible" sur le profil Sport (aucun, poids du corps, haltères, salle
  complète) qui filtre les programmes proposés - sans caméra ni capteur,
  juste une donnée déclarative déjà dans l'esprit "léger" d'UniGest.
- **Programme adaptatif simple** (inspiré de Freeletics, en règles
  déterministes et non en IA) : si moins de la moitié des séances d'une
  semaine ont été faites, la semaine suivante du programme est répétée au
  lieu d'avancer - pas besoin de modèle d'IA, juste une règle de recalage.
- **Streak visible** (inspiré de Strava) : déjà en place dans le code
  (`calculerStreakSemaines`) ; à afficher aussi sur le tableau de bord
  général, pas seulement sur la page Sport.
- **Séance du jour en un clic** (inspiré de Nike Training Club) : depuis
  "Aujourd'hui", proposer directement la prochaine séance du programme en
  cours plutôt que de rediriger vers la liste des programmes.

## Fonctionnalités manquantes chez les concurrents

- Aucune des références ne relie le sport aux autres domaines de la vie de
  l'utilisateur (finances d'un abonnement salle, objectifs personnels,
  calendrier) - c'est une carte qu'UniGest peut seul jouer en reliant
  Sport ↔ Objectifs ↔ Calendrier ↔ Finances dans un seul espace.
- Pas de lien entre une séance manquée et une tâche de rattrapage dans un
  gestionnaire de tâches généraliste (Strava/Freeletics restent cloisonnés
  à la case "sport").

## Améliorations possibles pour UniGest

- Relier une séance programmée à un créneau du calendrier personnel
  (module Calendrier) plutôt que de la laisser comme simple ligne de
  journal.
- Permettre de transformer un objectif ("courir un semi-marathon") en
  programme Sport directement depuis le module Objectifs (le programme
  `course_5km` existe déjà comme point de départ).
- Suivi de poids/charge simple en option (pas un module santé complet) si
  l'utilisateur fait de la musculation, pour objectiver la progression sans
  dépendre d'un capteur.

## Complexité technique

Faible à moyenne. Le socle (modèles de programme figés, génération en
masse, agrégats hebdo) est déjà en place sans dépendance externe. Le
matériel déclaré et le recalage adaptatif sont des règles supplémentaires
sur les données existantes, pas une nouvelle intégration.

## Coût de développement et de maintenance

Faible : pas d'API tierce, pas de capteur, pas de service d'IA. La
maintenance se limite à enrichir le catalogue de programmes
(`PROGRAMMES_SPORTIFS`) au fil du temps.

## Priorité de réalisation

Moyenne. Le module remplit déjà sa promesse de base (programme +
suggestion). Les enrichissements ci-dessus sont des gains d'engagement,
pas des manques critiques.

## Éléments à intégrer dans les futures versions

1. Champ "équipement disponible" + filtre de programmes.
2. Recalage adaptatif simple (règle de répétition de semaine).
3. Lien séance ↔ calendrier.
4. Lien objectif ↔ génération de programme.
