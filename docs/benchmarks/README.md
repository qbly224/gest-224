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

À compléter au fil de l'eau pour les autres modules.

## Fil conducteur qui ressort des fiches

Un même motif revient dans presque toutes les fiches rédigées à ce jour :
transformer une suggestion déjà affichée (compte, alerte) en **action à un
clic avec validation explicite** (envoyer une relance, réserver un
créneau, valider un budget) plutôt que de laisser l'utilisateur ressaisir
l'action ailleurs dans l'app. Première mise en œuvre : le bouton "Envoyer
la relance" sur les suggestions Entreprise et Association (cf.
`lib/actions/relances-suggestions.ts`).
