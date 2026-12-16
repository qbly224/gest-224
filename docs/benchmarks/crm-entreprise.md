# Fiche de benchmark - Module Clients/Devis (UniGest Entreprise)

Univers : Entreprise. État actuel du module dans le code : fiches
clients, devis → bon de commande → bon de livraison → facture, factures
d'acompte et avoirs, relances suggérées (devis sans réponse, clients
inactifs) (`lib/suggestions-entreprise.ts`, `app/(app)/clients/`,
`app/(app)/devis/`). Objectif assumé : rester léger, pour indépendants,
TPE/PME - jamais un ERP.

## Applications de référence

- **Pipedrive** - CRM visuel en pipeline (glisser-déposer les
  opportunités d'une étape à l'autre), pensé pour les commerciaux solos et
  petites équipes.
- **HubSpot CRM** (version gratuite/petite entreprise) - fiches contact
  très complètes avec historique unifié de toutes les interactions
  (emails, appels, documents) sur une seule timeline.
- **Axonaut** / **Sellsy** - combinent CRM + devis/factures pour TPE
  françaises, avec relances automatiques et suivi de trésorerie.
- **Henrri** - facturation très simple pour auto-entrepreneurs/TPE,
  référence pour la rapidité de création d'un devis.

## Points forts de chaque application

- Pipedrive : le pipeline visuel rend immédiatement visible où en est
  chaque prospect, sans rapport à générer - l'état commercial saute aux
  yeux.
- HubSpot : la timeline unifiée par client évite de chercher l'historique
  dans plusieurs outils (mail, facturation, notes) - tout est au même
  endroit.
- Axonaut/Sellsy : la relance de facture impayée est automatique et
  programmée, pas une tâche manuelle que le dirigeant doit se souvenir de
  faire.
- Henrri : un devis peut être créé et envoyé en moins de 2 minutes - zéro
  friction pour un besoin très fréquent chez un indépendant.

## Points forts déjà présents chez UniGest (à ne pas perdre)

UniGest a déjà, contrairement à beaucoup de ces outils pris isolément, la
chaîne documentaire complète devis → commande → livraison → facture →
avoir dans un seul flux cohérent, ce que Pipedrive/HubSpot n'offrent pas
du tout (ce sont des CRM purs, sans facturation réglementaire française).

## Fonctionnalités à reprendre sous une forme originale

- **Pipeline visuel simplifié** (inspiré de Pipedrive, en très léger) :
  une vue "Opportunités" optionnelle en colonnes (prospect → devis envoyé
  → accepté → facturé), réutilisant le statut déjà présent sur `Document`
  plutôt qu'un nouveau modèle de pipeline commercial.
- **Timeline par client** (inspiré de HubSpot, à partir des données déjà
  en base) : sur la fiche client, lister chronologiquement tous les
  documents (devis, factures...) déjà existants - probablement déjà
  partiellement présent, à vérifier/enrichir plutôt qu'à reconstruire.
- **Relance automatique programmée** (inspiré d'Axonaut/Sellsy) : les
  relances sont aujourd'hui des *suggestions* affichées sur le tableau de
  bord ; l'étape suivante cohérente avec la règle "validation requise pour
  les actions sensibles" est un bouton "Envoyer la relance" en un clic
  depuis la suggestion elle-même (génère l'e-mail, l'utilisateur
  valide/envoie), pas un envoi automatique silencieux.

## Fonctionnalités manquantes chez les concurrents

- Aucun des CRM purs (Pipedrive, HubSpot) ne gère la facturation légale
  française (mentions obligatoires, TVA, numérotation séquentielle) -
  c'est déjà le point fort d'UniGest, à mettre en avant plutôt qu'à
  combler.
- Les outils de facturation simples (Henrri) n'ont pas de vraie dimension
  CRM (pas de suivi de prospects avant le premier devis) - l'opportunité
  pour UniGest est de couvrir les deux sans basculer dans la lourdeur d'un
  CRM dédié.

## Améliorations possibles pour UniGest

- Ajouter un statut "prospect" (avant le premier devis) sur la fiche
  client, pour que les clients inactifs suggérés distinguent "prospect
  jamais converti" de "client existant qui ralentit".
- Bouton d'action directe depuis chaque suggestion de relance (cf.
  ci-dessus), avec modèle d'e-mail pré-rempli à valider.
- Vue pipeline en option pour les tenants qui gèrent plusieurs devis en
  parallèle (pas imposée par défaut - rester léger pour ceux qui n'en ont
  pas besoin).

## Complexité technique

Moyenne. La timeline et le statut prospect réutilisent le modèle
existant. Le pipeline visuel (glisser-déposer) demande plus de travail
front-end (drag-and-drop, cf. le pattern déjà utilisé pour le Kanban
Objectifs - à réutiliser). L'envoi d'e-mail de relance nécessite un
service d'envoi (déjà en place si un service transactionnel - Resend -
est déjà intégré ailleurs dans le produit).

## Coût de développement et de maintenance

Moyen. Pas de nouvelle dépendance pour la timeline/statut prospect. Le
pipeline visuel et l'envoi d'e-mail ajoutent de la surface à maintenir
(UI drag-and-drop, templates d'e-mail, suivi des envois).

## Priorité de réalisation

Haute pour le bouton d'action directe sur les relances (complète une
fonctionnalité déjà à moitié construite, forte valeur perçue). Moyenne
pour le statut prospect et la timeline. Basse pour le pipeline visuel
(confort, pas un manque qui bloque l'usage actuel).

## Éléments à intégrer dans les futures versions

1. Bouton "Envoyer la relance" directement sur les suggestions existantes.
2. Statut "prospect" sur la fiche client.
3. Timeline chronologique unifiée sur la fiche client (vérifier l'existant
   avant de reconstruire).
4. Vue pipeline visuelle en option.
