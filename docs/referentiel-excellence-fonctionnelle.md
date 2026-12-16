# Référentiel d'excellence fonctionnelle, d'accompagnement intelligent et de benchmark concurrentiel UniGest

Ce document fixe une exigence transversale : UniGest ne doit pas être une
simple collection de modules de gestion. Chaque module doit offrir une
expérience aussi complète, intelligente et accompagnante que les meilleures
applications spécialisées de son domaine - sans jamais copier leur interface
ou leurs fonctionnalités telles quelles.

S'applique aux trois univers (Personnel, Association, Entreprise), à tous
les modules, et à toutes les versions. Toute nouvelle fiche de module du
cahier des charges doit suivre la structure décrite ici.

## 1. Principe : s'inspirer, ne pas copier

Chaque module s'inspire des meilleures applications, plateformes et
logiciels existants dans son domaine, en étudiant :

- les fonctionnalités les plus appréciées ;
- les parcours utilisateurs les plus efficaces ;
- les outils qui facilitent réellement la vie ;
- les automatisations pertinentes ;
- les suggestions intelligentes ;
- les rappels et accompagnements ;
- les bonnes pratiques métier ;
- les fonctionnalités différenciantes que UniGest pourrait apporter.

Une fonctionnalité n'est jamais ajoutée simplement parce qu'elle existe chez
un concurrent : elle doit apporter une réelle valeur à l'utilisateur et
respecter la philosophie UniGest (léger, accessible, pas une usine à gaz).

Exemples de références par domaine (liste indicative, à enrichir au fil des
fiches de benchmark) :

- **Personnel** - tâches/organisation : gestionnaires de tâches et
  planificateurs ; sport : applications de coaching et de fitness ;
  finances : applications de budget ; nutrition : applications de
  planification de repas. Cette logique s'applique aux 38 domaines
  personnels, pas seulement à ces quatre exemples.
- **Association** - membres : plateformes de gestion associative et
  d'adhésions ; événements : plateformes de gestion événementielle ;
  trésorerie : logiciels de comptabilité associative.
- **Entreprise** - CRM : CRM pour indépendants et petites entreprises ;
  devis/facturation : logiciels modernes de facturation ; projets :
  plateformes de gestion de projets. Objectif : rester léger et adapté aux
  indépendants, microentreprises, TPE et PME - jamais un ERP industriel.

## 2. Structure obligatoire d'une fiche de module

| # | Élément obligatoire | Ce qu'il doit contenir |
|---|---|---|
| 1 | Présentation | Rôle et objectif du module |
| 2 | Références | Applications et plateformes de référence étudiées |
| 3 | Fonctionnalités | Fonctions essentielles et avancées |
| 4 | Actions | Tout ce que l'utilisateur peut réaliser |
| 5 | Suggestions | Recommandations automatiques et intelligentes |
| 6 | Accompagnement | Guides, conseils, programmes et assistants |
| 7 | Automatisations | Actions automatiques et règles configurables |
| 8 | Prérequis | Informations, paramètres et ressources nécessaires |
| 9 | Interconnexions | Relations avec les autres modules UniGest |
| 10 | Notifications | Rappels, alertes et événements |
| 11 | Statistiques | Indicateurs, historique et progression |
| 12 | Intelligence artificielle | Apports possibles de UniGest AI |
| 13 | Interfaces | Écrans, vues et parcours utilisateurs |

## 3. Le système de suggestions

Chaque module doit être capable de proposer des actions utiles au bon
moment (ex. UniGest Personnel - Aujourd'hui : tâches à répartir dans le
calendrier, séance de sport adaptée, dépense récurrente en hausse à
examiner).

Règles obligatoires, implémentées dans le code et pas seulement dans ce
document :

1. **Pertinentes, non envahissantes** - une suggestion ne s'affiche que
   lorsque sa condition de déclenchement est vraie ; pas de bruit permanent.
2. **Accepter, ignorer ou désactiver** - l'utilisateur doit toujours pouvoir
   fermer une suggestion ponctuellement (elle reviendra si la condition est
   encore vraie plus tard) ou la désactiver durablement. Implémenté via
   `Tenant.suggestionsMasquees` (cf. `lib/actions/suggestions.ts` et
   `components/app/suggestion-banner.tsx`) : un bouton de fermeture sur
   chaque carte de suggestion enregistre sa clé dans ce tableau et la carte
   ne réapparaît plus tant que l'utilisateur ne l'a pas réactivée.
3. **Expliquer pourquoi** - le texte de la suggestion énonce toujours le
   critère de déclenchement observé (ex. « devis envoyé depuis plus d'une
   semaine sans réponse »), jamais une recommandation sans justification.
4. **Données autorisées uniquement** - une suggestion ne doit utiliser que
   des données auxquelles l'utilisateur a autorisé l'accès (ex. le module
   santé féminine, chiffré et jamais activé par défaut, ne doit jamais
   alimenter une suggestion d'un autre module).
5. **Validation pour les actions sensibles** - une suggestion peut proposer
   une action, jamais l'exécuter elle-même ; toute action engageante
   (envoi d'une relance, génération en masse de données, etc.) reste un
   geste explicite de l'utilisateur.
6. **Limites médicales, financières ou juridiques** - les recommandations de
   ces natures restent informatives (constats sur les données de
   l'utilisateur) et ne se substituent jamais à un professionnel ; aucune
   formulation de diagnostic, de conseil juridique ou de conseil en
   investissement.

À ce jour (v1), les suggestions sont **déterministes** : calculées par des
règles sur les données déjà en base, sans appel à un service d'IA externe
(cf. `lib/suggestions-*.ts`, `lib/comptabilite/agregats*.ts`). Le module
d'intelligence artificielle (section 12 de chaque fiche) est une évolution
future, pas un prérequis pour proposer des suggestions utiles.

## 4. Progression intelligente

Chaque module évolue progressivement (v1 simple, puis enrichissement), mais
doit être pensé dès le départ pour sa vision complète : la v1 ne doit pas
fermer de porte qui obligerait à tout refaire pour atteindre la version
cible.

## 5. Benchmark fonctionnel permanent

Pour chaque module, une fiche de benchmark recense :

- applications de référence étudiées ;
- points forts de chaque application ;
- fonctionnalités à reprendre sous une forme originale ;
- fonctionnalités manquantes chez les concurrents (opportunité UniGest) ;
- améliorations possibles pour UniGest ;
- complexité technique ;
- coût de développement et de maintenance ;
- priorité de réalisation ;
- éléments à intégrer dans les futures versions.

Objectif : ne pas concevoir UniGest uniquement à partir de l'imagination de
l'équipe, mais à partir des meilleures pratiques du marché et des besoins
réels des utilisateurs.

Fiches déjà rédigées : voir `docs/benchmarks/`. Tous les modules du
cahier des charges initial sont désormais couverts pour les univers
Personnel (Sport, Finances, Tâches, Nutrition, Objectifs, Véhicules,
Calendrier, Notes, Mes documents, Logements, Voyages, Achats, Carrière,
Culture, Santé, Contacts, Automatisations, Patrimoine, Succession,
Garde-robe, Jardinage, Arbre généalogique) et Association (Membres/
Cotisations, Réunions/Événements, Trésorerie et comptabilité, Dons,
Annonces, Documents). Côté Entreprise : Clients/Devis, Chantiers,
Catalogue - restent Rapport, Équipe et Abonnement (pages de gestion
plutôt que modules métier comparables au marché, à évaluer au cas par
cas).

## 6. Conséquence sur le cahier des charges

Le cahier des charges ne doit plus seulement décrire ce que UniGest permet
de faire, mais aussi comment UniGest aide concrètement l'utilisateur à
savoir quoi faire, comment le faire, quand le faire et comment progresser.
C'est cette différence qui fait de UniGest une plateforme réellement utile
au quotidien, plutôt qu'un logiciel qui se contente de centraliser des
informations.
