# Fiche de benchmark - Module Santé (UniGest Personnel)

Univers : Personnel. État actuel : rendez-vous médicaux simples
(`RendezVousSante`), plus un module santé féminine strictement opt-in et
chiffré (`SuiviCycle`, cf. `Tenant.santeFeminineActivee`,
`lib/crypto-sensible.ts`). Domaine sensible : toute évolution doit
respecter la règle 6 du référentiel (jamais de recommandation médicale,
rester un carnet, pas un diagnostic).

## Applications de référence

- **Carnet de santé numérique** (dossier médical partagé, France) -
  centralisation mais complexe, hors de portée d'une v1.
- **Apple Health** - agrège des données d'appareils, pas pertinent ici
  (UniGest ne collecte aucune donnée de capteur).
- **Clue** / **Flo** - suivi de cycle, référence pour le module santé
  féminine déjà construit (chiffré, opt-in, choix déjà alignés avec ces
  bonnes pratiques).

## Points forts de chaque application

- Carnet de santé numérique : la notion de rappel pour un examen
  préventif périodique (dentiste tous les 6 mois, bilan annuel) est utile
  mais doit rester un simple rappel programmé par l'utilisateur
  lui-même, jamais une recommandation générée par l'application (règle 6
  du référentiel).
- Clue/Flo : le chiffrement et le caractère strictement opt-in déjà en
  place dans `SuiviCycle` correspondent exactement aux standards attendus
  pour ce type de donnée.

## Fonctionnalités à reprendre sous une forme originale

- **Rappel de rendez-vous à venir** : s'assurer que les rendez-vous
  santé des prochains jours apparaissent dans la cloche de notifications
  centralisée (cf. `lib/notifications.ts`), au même titre que les autres
  échéances - à vérifier si ce n'est pas déjà le cas.
- **Rappel récurrent défini par l'utilisateur** (ex. "visite dentiste
  tous les 6 mois") : un simple champ optionnel de périodicité sur un
  type de rendez-vous, jamais une suggestion médicale générée par
  l'application - l'utilisateur définit lui-même la fréquence souhaitée.

## Fonctionnalités manquantes chez les concurrents

- Rien à combler qui ne remette en cause la prudence déjà choisie pour ce
  module ; le référentiel impose explicitement de ne pas aller plus loin
  sans limite claire (pas de conseil médical, pas de diagnostic).

## Améliorations possibles pour UniGest

- Vérifier l'intégration des rendez-vous santé à venir dans la cloche de
  notifications centralisée.
- Rappel récurrent optionnel défini par l'utilisateur (périodicité
  choisie par lui, jamais suggérée par l'application).

## Complexité technique

Faible pour l'intégration aux notifications (réutilise l'infrastructure
existante). Faible pour le rappel récurrent simple (un champ optionnel
+ calcul de la prochaine échéance).

## Coût de développement et de maintenance

Faible.

## Priorité de réalisation

Moyenne pour l'intégration aux notifications (cohérence attendue avec le
reste de l'app). Basse pour le rappel récurrent, à ne construire qu'avec
un soin particulier sur la formulation (jamais prescriptive).

## Éléments à intégrer dans les futures versions

1. Intégration des rendez-vous santé à venir à la cloche de
   notifications centralisée.
2. Rappel récurrent optionnel, défini et piloté entièrement par
   l'utilisateur.
