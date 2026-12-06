CREATE TYPE "RoleConfianceSuccession" AS ENUM ('notaire', 'executeur_testamentaire', 'heritier', 'autre');

CREATE TABLE "personnes_confiance_succession" (
    "id" TEXT NOT NULL,
    "tenant_id" TEXT NOT NULL,
    "nom" TEXT NOT NULL,
    "role" "RoleConfianceSuccession" NOT NULL DEFAULT 'autre',
    "telephone" TEXT,
    "email" TEXT,
    "notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "personnes_confiance_succession_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "biens_succession" (
    "id" TEXT NOT NULL,
    "tenant_id" TEXT NOT NULL,
    "nom" TEXT NOT NULL,
    "description" TEXT,
    "valeur_estimee" DECIMAL(12,2),
    "document_personnel_id" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "biens_succession_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "personnes_confiance_succession_tenant_id_idx" ON "personnes_confiance_succession"("tenant_id");

CREATE INDEX "biens_succession_tenant_id_idx" ON "biens_succession"("tenant_id");

ALTER TABLE "personnes_confiance_succession" ADD CONSTRAINT "personnes_confiance_succession_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "biens_succession" ADD CONSTRAINT "biens_succession_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "biens_succession" ADD CONSTRAINT "biens_succession_document_personnel_id_fkey" FOREIGN KEY ("document_personnel_id") REFERENCES "documents_personnels"("id") ON DELETE SET NULL ON UPDATE CASCADE;
