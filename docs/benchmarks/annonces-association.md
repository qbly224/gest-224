# Fiche de benchmark - Module Annonces (UniGest Association)

Univers : Association. État actuel : annonce simple titre/contenu
(`Annonce`), diffusion par email aux membres via une file d'attente
(`JobEmail`, traitée par un job planifié) plutôt qu'un envoi bloquant.

## Applications de référence

- **AssoConnect** - communication avec modèles réutilisables et suivi
  d'ouverture.
- **Mailchimp** - référence de l'emailing, modèles et statistiques
  avancées, mais hors de portée en complexité pour une simple annonce
  associative.
- Groupe Facebook/WhatsApp - canal de diffusion le plus utilisé en
  pratique par les petites associations, gratuit et déjà connu des
  membres.

## Points forts de chaque application

- AssoConnect : les modèles réutilisables (convocation AG, rappel de
  réunion) évitent de retaper une structure similaire à chaque annonce.
- Mailchimp : les statistiques d'ouverture donnent une idée de la portée
  réelle d'une annonce - utile mais demande un tracking par pixel qui a
  un coût en vie privée, à peser avant d'envisager de le reproduire.

## Fonctionnalités à reprendre sous une forme originale

- **Modèle d'annonce réutilisable** (inspiré d'AssoConnect, version
  simple) : permettre de dupliquer une annonce existante comme point de
  départ, plutôt qu'un système de modèles séparé à maintenir.

## Fonctionnalités manquantes chez les concurrents

- Le suivi d'ouverture par pixel de tracking (Mailchimp) pose une
  question de vie privée que beaucoup de petites associations n'ont pas
  les moyens d'évaluer correctement - UniGest peut assumer de ne pas le
  proposer plutôt que de l'ajouter par défaut, ce qui serait cohérent
  avec l'esprit du référentiel (rester non intrusif).

## Améliorations possibles pour UniGest

- Dupliquer une annonce existante comme point de départ d'une nouvelle.

## Complexité technique

Faible : une simple copie des champs d'une annonce existante vers un
nouveau formulaire pré-rempli.

## Coût de développement et de maintenance

Faible.

## Priorité de réalisation

Basse : le module répond déjà à son usage principal (rédiger et diffuser
une annonce) ; la duplication est un confort, pas un manque critique.

## Éléments à intégrer dans les futures versions

1. Duplication d'une annonce existante comme point de départ.
