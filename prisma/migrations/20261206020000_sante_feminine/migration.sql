-- Module santé féminine (compte "particulier"), strictement opt-in (cf.
-- prisma/schema.prisma, Tenant.santeFeminineActivee et SuiviCycle).
-- symptomes/humeur/notes sont chiffrés applicativement côté app (cf.
-- lib/crypto-sensible.ts) : aucune donnée en clair n'est écrite dans ces
-- colonnes TEXT par le code de l'application.
ALTER TABLE "tenants" ADD COLUMN "sante_feminine_activee" BOOLEAN NOT NULL DEFAULT false;

CREATE TYPE "IntensiteCycle" AS ENUM ('legere', 'moyenne', 'forte');

CREATE TABLE "suivis_cycle" (
    "id" TEXT NOT NULL,
    "tenant_id" TEXT NOT NULL,
    "date_debut" TIMESTAMP(3) NOT NULL,
    "date_fin" TIMESTAMP(3),
    "intensite" "IntensiteCycle",
    "symptomes" TEXT,
    "humeur" TEXT,
    "notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "suivis_cycle_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "suivis_cycle_tenant_id_idx" ON "suivis_cycle"("tenant_id");

ALTER TABLE "suivis_cycle" ADD CONSTRAINT "suivis_cycle_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE CASCADE ON UPDATE CASCADE;
