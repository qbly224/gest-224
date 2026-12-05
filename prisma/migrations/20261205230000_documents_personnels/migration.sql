-- Module 05 du compte "particulier" : coffre documentaire personnel,
-- même mécanique de stockage que documents_associatifs (contenu en base)
-- mais catégories adaptées à un usage individuel (cf.
-- prisma/schema.prisma, DocumentPersonnel).
CREATE TYPE "CategorieDocumentPersonnel" AS ENUM ('identite', 'sante', 'finance', 'logement', 'vehicule', 'autre');

CREATE TABLE "documents_personnels" (
    "id" TEXT NOT NULL,
    "tenant_id" TEXT NOT NULL,
    "categorie" "CategorieDocumentPersonnel" NOT NULL DEFAULT 'autre',
    "titre" TEXT NOT NULL,
    "nom_fichier" TEXT NOT NULL,
    "type_mime" TEXT NOT NULL,
    "taille_octets" INTEGER NOT NULL,
    "contenu" BYTEA NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "documents_personnels_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "documents_personnels_tenant_id_idx" ON "documents_personnels"("tenant_id");

ALTER TABLE "documents_personnels" ADD CONSTRAINT "documents_personnels_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE CASCADE ON UPDATE CASCADE;
