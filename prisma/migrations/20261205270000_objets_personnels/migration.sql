-- Module 09 du compte "particulier" : liste de souhaits + inventaire
-- fusionnés (cf. prisma/schema.prisma, ObjetPersonnel).
CREATE TYPE "StatutObjet" AS ENUM ('souhaite', 'achete');

CREATE TABLE "objets_personnels" (
    "id" TEXT NOT NULL,
    "tenant_id" TEXT NOT NULL,
    "nom" TEXT NOT NULL,
    "statut" "StatutObjet" NOT NULL DEFAULT 'souhaite',
    "prix" DECIMAL(10,2),
    "date_achat" TIMESTAMP(3),
    "fin_garantie" TIMESTAMP(3),
    "notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "objets_personnels_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "objets_personnels_tenant_id_idx" ON "objets_personnels"("tenant_id");

ALTER TABLE "objets_personnels" ADD CONSTRAINT "objets_personnels_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE CASCADE ON UPDATE CASCADE;
