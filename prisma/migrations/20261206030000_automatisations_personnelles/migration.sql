CREATE TYPE "DeclencheurAutomatisation" AS ENUM ('echeance_tache', 'echeance_objectif', 'assurance_vehicule', 'controle_technique_vehicule', 'depart_voyage');

CREATE TABLE "automatisations_personnelles" (
    "id" TEXT NOT NULL,
    "tenant_id" TEXT NOT NULL,
    "nom" TEXT NOT NULL,
    "declencheur" "DeclencheurAutomatisation" NOT NULL,
    "jours_avant" INTEGER NOT NULL DEFAULT 1,
    "actif" BOOLEAN NOT NULL DEFAULT true,
    "derniere_execution" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "automatisations_personnelles_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "automatisations_personnelles_tenant_id_idx" ON "automatisations_personnelles"("tenant_id");

ALTER TABLE "automatisations_personnelles" ADD CONSTRAINT "automatisations_personnelles_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE CASCADE ON UPDATE CASCADE;
