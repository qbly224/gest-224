# Fiches de benchmark concurrentiel

Une fiche par module, suivant le gabarit défini dans
`docs/referentiel-excellence-fonctionnelle.md` (section 5). Chaque fiche
recense les applications de référence étudiées, leurs points forts, ce
qui vaut la peine d'être repris sous une forme originale, les manques du
marché qu'UniGest peut combler, et une priorité de réalisation.

Fiches disponibles :

- [Sport (Personnel)](./sport.md)
- [Finances (Personnel)](./finances-personnel.md)
- [Tâches (Personnel)](./taches-personnel.md)
- [Clients/Devis - CRM (Entreprise)](./crm-entreprise.md)
- [Chantiers - Projets et réalisations (Entreprise)](./chantiers-entreprise.md)
- [Membres/Cotisations (Association)](./membres-association.md)
- [Réunions/Événements (Association)](./reunions-association.md)
- [Trésorerie et comptabilité (Association)](./tresorerie-association.md)
- [Nutrition (Personnel)](./nutrition-personnel.md)
- [Objectifs (Personnel)](./objectifs-personnel.md)
- [Véhicules (Personnel)](./vehicules-personnel.md)
- [Dons (Association)](./dons-association.md)
- [Catalogue (Entreprise)](./catalogue-entreprise.md)
- [Calendrier (Personnel)](./calendrier-personnel.md)
- [Notes (Personnel)](./notes-personnel.md)
- [Mes documents (Personnel)](./mes-documents-personnel.md)
- [Logements (Personnel)](./logements-personnel.md)
- [Voyages (Personnel)](./voyages-personnel.md)
- [Achats (Personnel)](./achats-personnel.md)
- [Carrière (Personnel)](./carriere-personnel.md)
- [Culture (Personnel)](./culture-personnel.md)
- [Santé (Personnel)](./sante-personnel.md)
- [Contacts (Personnel)](./contacts-personnel.md)
- [Automatisations (Personnel)](./automatisations-personnel.md)
- [Patrimoine (Personnel)](./patrimoine-personnel.md)
- [Succession (Personnel)](./succession-personnel.md)
- [Garde-robe (Personnel)](./garde-robe-personnel.md)
- [Jardinage (Personnel)](./jardinage-personnel.md)
- [Arbre généalogique (Personnel)](./arbre-genealogique-personnel.md)
- [Annonces (Association)](./annonces-association.md)
- [Documents (Association)](./documents-association.md)

Toutes les fiches du cahier des charges initial sont désormais rédigées
pour les univers Personnel et Association. Restent à traiter côté
Entreprise : Rapport financier, Équipe et Abonnement (pages de gestion
plutôt que modules métier comparables à des applications concurrentes -
à évaluer au cas par cas si une fiche y apporte une réelle valeur).

## Fil conducteur qui ressort des fiches

Un même motif revient dans presque toutes les fiches rédigées à ce jour :
transformer une suggestion déjà affichée (compte, alerte) en **action à un
clic avec validation explicite** (envoyer une relance, réserver un
créneau, valider un budget) plutôt que de laisser l'utilisateur ressaisir
l'action ailleurs dans l'app. Première mise en œuvre : le bouton "Envoyer
la relance" sur les suggestions Entreprise et Association (cf.
`lib/actions/relances-suggestions.ts`).

Second motif, très présent dans les fiches des modules Personnel les
plus récents (Achats, Contacts, Jardinage, Mes documents...) : plusieurs
suggestions à priorité "haute" ne nécessitent aucune nouvelle donnée ni
migration de schéma, car le champ qui les rendrait possibles existe déjà
en base sans suggestion associée (`finGarantie` sur un objet,
`dateAnniversaire` sur un contact, `frequenceArrosageJours`/
`dernierArrosage` sur une plante...). Ces suggestions "prêtes à coder"
sont les candidates naturelles pour la prochaine vague d'implémentation,
avant tout développement nécessitant une migration.
