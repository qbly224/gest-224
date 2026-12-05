-- Module 06 du compte "particulier" : fiche véhicule (cf.
-- prisma/schema.prisma, VehiculePersonnel).
CREATE TABLE "vehicules_personnels" (
    "id" TEXT NOT NULL,
    "tenant_id" TEXT NOT NULL,
    "marque" TEXT NOT NULL,
    "modele" TEXT NOT NULL,
    "immatriculation" TEXT,
    "kilometrage" INTEGER,
    "date_assurance" TIMESTAMP(3),
    "date_controle_technique" TIMESTAMP(3),
    "notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "vehicules_personnels_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "vehicules_personnels_tenant_id_idx" ON "vehicules_personnels"("tenant_id");

ALTER TABLE "vehicules_personnels" ADD CONSTRAINT "vehicules_personnels_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE CASCADE ON UPDATE CASCADE;
