-- Module 07 du compte "particulier" : fiche logement (cf.
-- prisma/schema.prisma, LogementPersonnel).
CREATE TYPE "TypeLogement" AS ENUM ('principale', 'secondaire', 'locatif', 'autre');

CREATE TABLE "logements_personnels" (
    "id" TEXT NOT NULL,
    "tenant_id" TEXT NOT NULL,
    "nom" TEXT NOT NULL,
    "type" "TypeLogement" NOT NULL DEFAULT 'principale',
    "adresse" TEXT,
    "notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "logements_personnels_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "logements_personnels_tenant_id_idx" ON "logements_personnels"("tenant_id");

ALTER TABLE "logements_personnels" ADD CONSTRAINT "logements_personnels_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE CASCADE ON UPDATE CASCADE;
