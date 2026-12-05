-- Module 12 du compte "particulier" : bibliothèque et culture fusionnées
-- en une seule collection (cf. prisma/schema.prisma, OeuvreCulturelle).
CREATE TYPE "TypeOeuvre" AS ENUM ('livre', 'film', 'serie', 'podcast', 'jeu_video', 'musique', 'autre');
CREATE TYPE "StatutOeuvre" AS ENUM ('a_decouvrir', 'en_cours', 'termine', 'abandonne');

CREATE TABLE "oeuvres_culturelles" (
    "id" TEXT NOT NULL,
    "tenant_id" TEXT NOT NULL,
    "type" "TypeOeuvre" NOT NULL DEFAULT 'livre',
    "titre" TEXT NOT NULL,
    "auteur" TEXT,
    "statut" "StatutOeuvre" NOT NULL DEFAULT 'a_decouvrir',
    "note" INTEGER,
    "notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "oeuvres_culturelles_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "oeuvres_culturelles_tenant_id_idx" ON "oeuvres_culturelles"("tenant_id");

ALTER TABLE "oeuvres_culturelles" ADD CONSTRAINT "oeuvres_culturelles_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE CASCADE ON UPDATE CASCADE;
