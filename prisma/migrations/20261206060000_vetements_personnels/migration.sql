CREATE TYPE "CategorieVetement" AS ENUM ('haut', 'bas', 'chaussures', 'exterieur', 'accessoire', 'autre');

CREATE TABLE "vetements_personnels" (
    "id" TEXT NOT NULL,
    "tenant_id" TEXT NOT NULL,
    "nom" TEXT NOT NULL,
    "categorie" "CategorieVetement" NOT NULL DEFAULT 'autre',
    "taille" TEXT,
    "couleur" TEXT,
    "notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "vetements_personnels_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "vetements_personnels_tenant_id_idx" ON "vetements_personnels"("tenant_id");

ALTER TABLE "vetements_personnels" ADD CONSTRAINT "vetements_personnels_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE CASCADE ON UPDATE CASCADE;
