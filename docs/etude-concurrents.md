# Document 05 - Étude des concurrents

Recherche faite le **2026-12-25**. À refaire au plus tard en mars 2027 : les
prix changent vite, et plusieurs promotions s'arrêtent le 31 décembre 2026.

**Comment lire ce document**

- « Page officielle » : prix ou fonction lu sur le site de l'éditeur.
- « Source tierce » : comparateur ou article. À vérifier avant de s'en servir.
- « ? » : non indiqué sur la page lue. Cela ne veut pas dire « absent ».
- Les nombres d'utilisateurs sont ceux que les éditeurs annoncent eux-mêmes.
- Aucun de ces logiciels n'a été testé avec un compte.

## 1. L'essentiel

1. **Le plus urgent est la facture électronique.** Depuis le 1er septembre
   2026, toute entreprise assujettie à la TVA, micro-entreprise comprise, doit
   pouvoir en recevoir par une plateforme agréée. Elle devra en émettre à partir
   du 1er septembre 2027. UniGest n'est relié à aucune plateforme agréée.
2. **La facturation seule ne se vend presque plus.** Indy, Abby et Tiime
   offrent devis et factures illimités à 0 €. La formule gratuite d'UniGest
   s'arrête à 4 documents par mois.
3. **Personne, dans ce qui a été trouvé, ne réunit vie personnelle, association
   et entreprise dans un seul compte.** C'est la place à prendre. Une seule
   recherche a porté sur ce point : c'est un bon indice, pas une preuve.
4. **Le prix unique de 19 € est un atout pour les équipes**, moins pour une
   personne seule.

## 2. Ce que la loi impose

| Obligation | Date | Situation d'UniGest |
|---|---|---|
| Recevoir des factures électroniques | 1er septembre 2026, toutes tailles | Non couvert |
| Émettre par une plateforme agréée | 1er septembre 2027 pour PME et micro | Non couvert |
| Transmettre les données de vente et de paiement (e-reporting) | 1er septembre 2027 pour PME et micro | Non couvert |
| Quatre nouvelles mentions sur les factures | 1er septembre 2027 pour PME et micro | Une sur quatre, voir plus bas |

Les entreprises en franchise de TVA sont concernées aussi. Un PDF envoyé par
email ne sera plus conforme entre entreprises.

**Amendes** : 50 € par facture non électronique (15 000 € par an au plus). Sans
plateforme pour recevoir : mise en demeure, puis 500 € après 3 mois, puis
1 000 € tous les 3 mois. L'administration annonce une phase de démarrage
bienveillante.

**Deux voies possibles** : devenir plateforme agréée (lourd, immatriculation par
l'administration), ou rester « solution compatible » en se branchant sur une
plateforme agréée. La seconde est la seule réaliste pour UniGest.

**Mentions** : le SIREN du client peut se lire dans son SIRET, déjà imprimé quand
il est renseigné. Manquent la nature de l'opération (biens, services ou les
deux), l'option de TVA sur les débits et l'adresse de livraison.

**Associations** : le critère est la TVA, pas le statut loi 1901. Pour une
association non assujettie, les sources tierces se contredisent. À vérifier sur
impots.gouv.fr, dont la page était en maintenance le jour de l'étude.

### Un texte du site à corriger

L'accueil annonce une « facturation électronique conforme (format Factur-X) ».
La page À propos précise « PDF/A-3 ». Or notre propre code (`lib/facturx/embarquer.ts`)
indique que le fichier produit n'est pas garanti PDF/A-3 et doit être validé, et
le bouton de l'application dit « bêta ». La promesse publique dépasse la réalité.

## 3. Les concurrents

### Entreprise

| Logiciel | Pour qui | Prix lus | Source |
|---|---|---|---|
| Axonaut | TPE, tout-en-un | 97 € HT par utilisateur et par mois ; 58,20 € avec 3 ans d'engagement | Officielle |
| Pennylane | Indépendants à PME, avec l'expert-comptable | Indépendants : 7, 14, 24 ou 79 € HT par mois | Officielle |
| Sellsy | TPE et PME, commercial | Facturation : 39, 59 ou 79 € HT par utilisateur et par mois, payé à l'année, hors promotion ; Vente et Facturation : 49, 89 ou 119 €, 2 utilisateurs minimum | Officielle |
| Odoo | Toutes tailles | Une application gratuite ; Standard 19,90 € par utilisateur et par mois la première année, puis 24,90 € (paiement annuel) | Officielle, page difficile à lire |
| Indy | Indépendants | 0 € ; 9 € ; 22 ou 49 € ; dès 71 € HT par mois, payé à l'année | Officielle |
| Abby | Micro-entrepreneurs | 0 € ; 9 € ; 15 € ; 33 € HT par mois (24,75 € en promotion) | Officielle |
| Tiime | Micro et TPE | 0 € ; 9,99 € ; 17,99 € ; 24,99 € HT par mois, payé à l'année | Officielle |
| Sage Active | TPE et PME | Gratuit limité à 5 factures par mois ; environ 25 € ; 49 € HT | Tierce, sage.com refuse la lecture automatique |

**Ce que chacun fait bien, et où il laisse de la place**

- **Axonaut** : tout est inclus, y compris stock, congés et SAV ; plateforme
  agréée depuis janvier 2026. Les avis lui reprochent surtout son prix et un
  support limité sur les cas complexes.
- **Pennylane** : la référence avec l'expert-comptable, plateforme agréée. Les
  avis citent un support difficile à joindre et des bugs de synchronisation.
- **Sellsy** : le plus fort sur la prospection et la relance. Prix par
  utilisateur et engagement de 12 mois.
- **Odoo** : le plus complet. Les avis de petites structures parlent d'une mise en
  place longue et complexe.
- **Indy, Abby, Tiime** : la menace directe. Gratuits, simples, facture
  électronique incluse. Ils s'arrêtent à l'activité professionnelle : aucune
  gestion d'association ni de vie personnelle sur les pages lues.
- **Sage** : la confiance et l'expertise comptable. UniGest n'a pas intérêt à
  l'affronter sur ce terrain.

### Association

| Logiciel | Prix lus | Points forts |
|---|---|---|
| HelloAsso | 0 €, financé par les contributions volontaires des payeurs | Paiement, adhésions, dons, billetterie ; 480 000 associations annoncées |
| AssoConnect | 0 € ; 26 € ; 32 € TTC par mois payé à l'année, selon le nombre de contacts ; modules à l'unité | Paiement et billetterie gratuits, comptabilité complète, plateforme agréée |
| Yapla | 0 € ; formules payantes dont le prix n'était pas lisible | Paiement gratuit, site web, formation |

Les trois encaissent en ligne gratuitement. **UniGest n'encaisse pas en ligne :
c'est le premier manque de l'univers Association.** Les avis reprochent à
HelloAsso la façon de proposer la contribution au payeur, et à AssoConnect son
prix.

### Personnel

| Application | Prix lus | Domaine |
|---|---|---|
| Todoist | 0 ; 5 $ par mois payé à l'année ou 7 $ au mois | Tâches |
| Notion | 0 ; 10 $ ; 20 $ par personne et par mois | Notes et bases de données |
| FamilyWall | 0 ; 44,99 $ par an ou 7,99 $ par mois | Organisation familiale |
| Bankin' Plus | 39,90 € par an (source tierce) | Budget relié à la banque |

UniGest couvre une vingtaine de modules gratuitement. Chacune de ces
applications est plus profonde dans son domaine. Le détail est dans les
[31 fiches par module](./benchmarks/README.md).

## 4. Matrice comparative

### Entreprise

| Fonction | UniGest | Axonaut | Pennylane | Sellsy | Odoo | Indy | Abby | Tiime |
|---|---|---|---|---|---|---|---|---|
| Facture électronique par plateforme agréée | **Non** | Oui | Oui | Annoncée conforme | Oui (tierce) | Oui, gratuit | Incluse, gratuit | Oui, gratuit |
| Devis et factures illimités à 0 € | Non, 4 par mois | Non | Non | Non | Une seule application | Oui | Oui | Oui |
| Connexion bancaire | **Non** | Oui | Oui | Oui | Oui | Oui | Dès 15 € | Dès 17,99 € |
| Signature électronique | **Non** | 1 € par signature | Formules hautes | 50 par an ou plus | Oui | Dès 9 € | Dès 15 € | 24,99 € |
| Lecture des justificatifs | **Non** | Oui | Oui | Oui | Crédits payants | Photo | Formule haute | Oui |
| Relances d'impayés automatiques | Oui | Oui | Oui | Oui | ? | Dès 9 € | Dès 15 € | Relance incluse |
| Accès comptable | Oui | Oui | Oui | Oui | Payant | ? | ? | Oui |
| Projets ou chantiers | Oui | Oui | ? | ? | Oui | ? | ? | ? |
| API | Oui, lire et ajouter | Oui | Oui | Oui | Formule haute | ? | ? | Par Make |
| Assistant ou fonctions IA | **Non** | ChatGPT et Claude | ? | Oui | Formule haute | Classement bancaire | Oui | ? |
| Application mobile | Non (exclue du périmètre) | Oui | ? | Oui | ? | Oui | Oui | ? |
| Espace association dans le même compte | **Oui** | ? | ? | ? | ? | ? | ? | ? |
| Espace personnel dans le même compte | **Oui** | ? | ? | ? | ? | ? | ? | ? |

### Association

| Fonction | UniGest | HelloAsso | AssoConnect | Yapla |
|---|---|---|---|---|
| Paiement en ligne | **Non** | Gratuit | Gratuit | Gratuit |
| Billetterie | **Non** | Gratuit | Gratuit | Gratuit |
| Reçus fiscaux de dons | **Non** (reçu de paiement seulement) | ? | Gratuit | ? |
| Fichier des membres | Gratuit jusqu'à 10, puis 19 € | Adhésions | Dès 26 € ou module à 23 € | Oui |
| Réunions et présences | Oui | ? | Présences | ? |
| Comptabilité et budget | Simplifiée, budget prévisionnel | ? | Complète, 32 € | Oui |
| Droits par rôle | Oui | ? | Oui | ? |

## 5. À égaler, à améliorer, à inventer

**À égaler (sans quoi on perd le client)**

1. Réception puis émission par une plateforme agréée.
2. Encaissement en ligne pour les associations.
3. Connexion bancaire.
4. Signature électronique des devis.

**À améliorer (nous l'avons, d'autres le font mieux)**

- La formule gratuite Entreprise, trop courte face à trois offres illimitées.
- Les reçus d'association : étudier le reçu fiscal, avec ses règles propres.
- La saisie des dépenses, encore manuelle.
- Les connecteurs : l'API existe, mais rien n'est prêt à l'emploi.

**À inventer (là où nous sommes seuls)**

- « Aujourd'hui » et « À anticiper » sur les trois vies à la fois.
- Passer d'un espace à l'autre sans jamais mélanger les données.
- Le parcours du porteur de projet : une vie, puis une association, puis une
  entreprise, sans changer d'outil.

## 6. Suggestions, IA et automatisations

- **Suggestions** : déjà un point fort. Elles s'expliquent, s'ignorent et mènent à
  une action validée. Règles dans le
  [référentiel](./referentiel-excellence-fonctionnelle.md).
- **IA** : Axonaut, Sellsy, Abby, Odoo et Notion la mettent en avant. Elle devient
  attendue, mais n'est pas une obligation légale. Elle passe donc après la
  plateforme agréée.
- **Par où commencer** : lire un justificatif et préparer la dépense, que
  l'utilisateur valide. Gain visible, risque faible, coût mesurable.
- **Règle à garder** : l'IA propose, la personne valide, et jamais de données
  d'un espace dans un autre sans accord.

## 7. Relier les trois univers

- Cloisonnés par défaut. Vie privée, association et entreprise ne se mélangent
  jamais.
- Reliés à la demande : une vue commune des échéances existe déjà.
- Étape suivante possible, toujours validée par la personne : transformer une
  note de frais personnelle en dépense de l'association ou de l'entreprise.

## 8. Mobile et expérience

L'application mobile est exclue du périmètre demandé. À savoir : plusieurs
concurrents en ont une, surtout pour photographier un justificatif. En
attendant, soigner cette action dans le navigateur du téléphone.

## 9. Intégrations et partenaires

| Besoin | Type de partenaire | Pistes |
|---|---|---|
| Facture électronique | Plateforme agréée ouverte aux éditeurs | B2Brouter (marque blanche), Iopole (sur devis) ; aucun tarif public trouvé |
| Paiement des associations | Prestataire de paiement, ou lien HelloAsso | Commencer par un simple lien HelloAsso |
| Banque | Agrégateur bancaire agréé | À chiffrer |
| Signature | Prestataire de signature | À chiffrer |
| Comptables | Cabinets | L'accès lecture seule est prêt à être montré |

## 10. Tarifs

Coût mensuel pour **3 personnes**, avec des fonctions différentes d'un outil à
l'autre :

| Logiciel | Coût | Base |
|---|---|---|
| Tiime Smart | 17,99 € HT | Multi-utilisateurs inclus, nombre non précisé |
| **UniGest Starter** | **19 €** | Pas de prix par personne |
| Abby Premium | 33 € HT | Multi-utilisateurs inclus, hors promotion |
| Odoo Standard | 74,70 € HT | 3 x 24,90 €, paiement annuel, après la première année |
| Sellsy Facturation Standard | 117 € HT | 3 x 39 €, paiement annuel, hors promotion |
| Axonaut, 3 ans d'engagement | 174,60 € HT | 3 x 58,20 € |
| Axonaut sans engagement | 291 € HT | 3 x 97 € |

- **Garder** le prix unique : c'est simple et rare.
- **Préciser** HT ou TTC : aucun texte trouvé sur le site ne le dit pour les 19 €.
- **Revoir** les 4 documents gratuits par mois. Piste : factures gratuites
  illimitées, et 19 € pour l'équipe, la comptabilité, les chantiers et l'API.
- **Attendre** le coût de la plateforme agréée avant de fixer quoi que ce soit.

## 11. Opportunités et menaces

**Opportunités** : la personne qui a plusieurs casquettes ; les petites
associations dont les dirigeants sont aussi indépendants ; les équipes fatiguées
du prix par utilisateur.

**Menaces** : risquer de perdre une entreprise le jour où elle choisit sa plateforme
agréée, souvent livrée avec un logiciel de facturation gratuit ; des concurrents gratuits et connus ; l'image d'un outil qui
fait tout sans être profond.

## 12. Feuille de route proposée

| Ordre | Action | Ce qu'il faut |
|---|---|---|
| 1. Tout de suite | Corriger « conforme » sur le site, préciser HT ou TTC | Ton accord |
| 2. Tout de suite | Demander un devis à 2 ou 3 plateformes agréées | Toi : contact commercial |
| 3. Sans attendre le prestataire | Ajouter les trois mentions manquantes, produire un fichier Factur-X validé | Développement seul |
| 4. Dès le contrat signé | Recevoir, puis émettre, avant le 1er septembre 2027 | Plateforme choisie |
| 5. Ensuite | Revoir la formule gratuite | Décision commerciale |
| 6. Ensuite | Paiement en ligne des associations | Compte de paiement |
| 7. Puis | Banque, signature, lecture des justificatifs | Prestataires et budget |

## 13. Ce qui n'a pas pu être vérifié

- La liste officielle des plateformes agréées et la page d'impots.gouv.fr.
- Les prix de Sage et de Bankin', connus par des sources tierces.
- Les prix payants de Yapla, et le nombre exact de contacts compris dans les
  26 € et 32 € d'AssoConnect.
- Le coût d'une plateforme agréée pour un éditeur.
- Les cases « ? » de la matrice.

## Sources

**Officielles** :
[economie.gouv.fr, facturation électronique](https://www.economie.gouv.fr/tout-savoir-sur-la-facturation-electronique-pour-les-entreprises),
[Service Public, calendrier et mentions](https://entreprendre.service-public.gouv.fr/actualites/A15683),
[Service Public, sanctions](https://entreprendre.service-public.gouv.fr/actualites/A18802).

**Éditeurs** :
[Axonaut](https://axonaut.com/tarifs), [Pennylane](https://www.pennylane.com/fr/tarifs),
[Sellsy](https://go.sellsy.com/offres), [Odoo](https://www.odoo.com/fr_FR/pricing),
[Indy](https://www.indy.fr/tarifs/), [Abby](https://abby.fr/tarifs),
[Tiime](https://www.tiime.fr/tarifs), [HelloAsso](https://info.helloasso.com/modele-economique),
[AssoConnect](https://www.assoconnect.com/tarifs/), [Yapla](https://www.yapla.com/fr-fr/offres),
[Todoist](https://www.todoist.com/fr/pricing), [Notion](https://www.notion.com/fr/pricing),
[FamilyWall](https://www.familywall.com/pricing.html),
[B2Brouter](https://www.b2brouter.net/fr/edocsync-pdp/).

**Tierces** :
[Sage](https://www.comparabanques.fr/banque-pro/logiciel-facturation/sage),
[Odoo plateforme agréée](https://www.ideal-investisseur.fr/plateforme-agreee-facturation-electronique/odoo),
[Iopole](https://www.comparatif-facture-electronique.fr/iopole-facturation-electronique-avis/),
[Bankin'](https://www.moneyvox.fr/epargne/bankin),
[avis Axonaut](https://www.comparabanques.fr/banque-pro/logiciel-facturation/axonaut),
[avis Pennylane](https://www.capterra.fr/software/218672/pennylane),
[avis Odoo](https://www.capterra.fr/software/135618/odoo),
[avis HelloAsso](https://www.capterra.fr/software/183414/helloasso),
[avis AssoConnect](https://fr.trustpilot.com/review/assoconnect.com),
[associations et TVA](https://www.fiducial.fr/facturation-electronique/actualites-conseils/associations-facturation-electronique).
