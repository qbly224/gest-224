ALTER TYPE "DeclencheurAutomatisation" ADD VALUE IF NOT EXISTS 'facture_impayee';
ALTER TYPE "DeclencheurAutomatisation" ADD VALUE IF NOT EXISTS 'devis_sans_reponse';
ALTER TYPE "DeclencheurAutomatisation" ADD VALUE IF NOT EXISTS 'echeance_chantier';
ALTER TYPE "DeclencheurAutomatisation" ADD VALUE IF NOT EXISTS 'reunion_a_venir';
ALTER TYPE "DeclencheurAutomatisation" ADD VALUE IF NOT EXISTS 'cotisation_impayee';
ALTER TABLE "automatisations_personnelles" ADD COLUMN IF NOT EXISTS "prevenir_concernes" BOOLEAN NOT NULL DEFAULT false;
