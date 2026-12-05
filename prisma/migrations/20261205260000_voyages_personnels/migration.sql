-- Module 08 du compte "particulier" : fiche voyage (cf.
-- prisma/schema.prisma, VoyagePersonnel).
CREATE TYPE "StatutVoyage" AS ENUM ('projet', 'reserve', 'en_cours', 'termine');

CREATE TABLE "voyages_personnels" (
    "id" TEXT NOT NULL,
    "tenant_id" TEXT NOT NULL,
    "destination" TEXT NOT NULL,
    "date_debut" TIMESTAMP(3),
    "date_fin" TIMESTAMP(3),
    "budget" DECIMAL(10,2),
    "statut" "StatutVoyage" NOT NULL DEFAULT 'projet',
    "notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "voyages_personnels_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "voyages_personnels_tenant_id_idx" ON "voyages_personnels"("tenant_id");

ALTER TABLE "voyages_personnels" ADD CONSTRAINT "voyages_personnels_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE CASCADE ON UPDATE CASCADE;
