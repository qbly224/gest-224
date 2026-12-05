-- Module 04 du compte "particulier" : objectifs personnels avec suivi de
-- progression (cf. prisma/schema.prisma, ObjectifPersonnel).
CREATE TYPE "StatutObjectif" AS ENUM ('en_cours', 'atteint', 'abandonne');

CREATE TABLE "objectifs_personnels" (
    "id" TEXT NOT NULL,
    "tenant_id" TEXT NOT NULL,
    "titre" TEXT NOT NULL,
    "description" TEXT,
    "echeance" TIMESTAMP(3),
    "statut" "StatutObjectif" NOT NULL DEFAULT 'en_cours',
    "progression" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "objectifs_personnels_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "objectifs_personnels_tenant_id_idx" ON "objectifs_personnels"("tenant_id");

ALTER TABLE "objectifs_personnels" ADD CONSTRAINT "objectifs_personnels_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE CASCADE ON UPDATE CASCADE;
