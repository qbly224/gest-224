-- Module 14 du compte "particulier" : carnet de contacts (cf.
-- prisma/schema.prisma, ContactPersonnel).
CREATE TYPE "RelationContact" AS ENUM ('famille', 'ami', 'collegue', 'connaissance', 'autre');

CREATE TABLE "contacts_personnels" (
    "id" TEXT NOT NULL,
    "tenant_id" TEXT NOT NULL,
    "prenom" TEXT NOT NULL,
    "nom" TEXT,
    "relation" "RelationContact" NOT NULL DEFAULT 'ami',
    "email" TEXT,
    "telephone" TEXT,
    "date_anniversaire" TIMESTAMP(3),
    "notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "contacts_personnels_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "contacts_personnels_tenant_id_idx" ON "contacts_personnels"("tenant_id");

ALTER TABLE "contacts_personnels" ADD CONSTRAINT "contacts_personnels_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE CASCADE ON UPDATE CASCADE;
