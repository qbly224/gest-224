-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "CategorieDocumentAssociatif" ADD VALUE 'contrat';
ALTER TYPE "CategorieDocumentAssociatif" ADD VALUE 'assurance';
ALTER TYPE "CategorieDocumentAssociatif" ADD VALUE 'attestation';

-- AlterEnum
ALTER TYPE "DeclencheurAutomatisation" ADD VALUE 'document_expire';

-- AlterTable
ALTER TABLE "documents_associatifs" ADD COLUMN     "date_expiration" TIMESTAMP(3),
ADD COLUMN     "depose_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "texte" TEXT,
ADD COLUMN     "version" INTEGER NOT NULL DEFAULT 1;

-- AlterTable
ALTER TABLE "documents_personnels" ADD COLUMN     "date_expiration" TIMESTAMP(3),
ADD COLUMN     "depose_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "texte" TEXT,
ADD COLUMN     "version" INTEGER NOT NULL DEFAULT 1;

-- CreateTable
CREATE TABLE "versions_documents" (
    "id" TEXT NOT NULL,
    "tenant_id" TEXT NOT NULL,
    "personnel_id" TEXT,
    "associatif_id" TEXT,
    "numero" INTEGER NOT NULL,
    "nom_fichier" TEXT NOT NULL,
    "type_mime" TEXT NOT NULL,
    "taille_octets" INTEGER NOT NULL,
    "contenu" BYTEA NOT NULL,
    "depose_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "versions_documents_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "partages_documents" (
    "id" TEXT NOT NULL,
    "tenant_id" TEXT NOT NULL,
    "personnel_id" TEXT,
    "associatif_id" TEXT,
    "jeton_hash" TEXT NOT NULL,
    "expire_at" TIMESTAMP(3) NOT NULL,
    "revoque_at" TIMESTAMP(3),
    "consultations" INTEGER NOT NULL DEFAULT 0,
    "dernier_acces_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "partages_documents_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "liens_documents" (
    "id" TEXT NOT NULL,
    "tenant_id" TEXT NOT NULL,
    "personnel_a_id" TEXT,
    "personnel_b_id" TEXT,
    "associatif_a_id" TEXT,
    "associatif_b_id" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "liens_documents_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "versions_documents_tenant_id_idx" ON "versions_documents"("tenant_id");

-- CreateIndex
CREATE INDEX "versions_documents_personnel_id_idx" ON "versions_documents"("personnel_id");

-- CreateIndex
CREATE INDEX "versions_documents_associatif_id_idx" ON "versions_documents"("associatif_id");

-- CreateIndex
CREATE UNIQUE INDEX "partages_documents_jeton_hash_key" ON "partages_documents"("jeton_hash");

-- CreateIndex
CREATE INDEX "partages_documents_tenant_id_idx" ON "partages_documents"("tenant_id");

-- CreateIndex
CREATE INDEX "partages_documents_personnel_id_idx" ON "partages_documents"("personnel_id");

-- CreateIndex
CREATE INDEX "partages_documents_associatif_id_idx" ON "partages_documents"("associatif_id");

-- CreateIndex
CREATE INDEX "liens_documents_tenant_id_idx" ON "liens_documents"("tenant_id");

-- CreateIndex
CREATE INDEX "liens_documents_personnel_a_id_idx" ON "liens_documents"("personnel_a_id");

-- CreateIndex
CREATE INDEX "liens_documents_personnel_b_id_idx" ON "liens_documents"("personnel_b_id");

-- CreateIndex
CREATE INDEX "liens_documents_associatif_a_id_idx" ON "liens_documents"("associatif_a_id");

-- CreateIndex
CREATE INDEX "liens_documents_associatif_b_id_idx" ON "liens_documents"("associatif_b_id");

-- AddForeignKey
ALTER TABLE "versions_documents" ADD CONSTRAINT "versions_documents_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "versions_documents" ADD CONSTRAINT "versions_documents_personnel_id_fkey" FOREIGN KEY ("personnel_id") REFERENCES "documents_personnels"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "versions_documents" ADD CONSTRAINT "versions_documents_associatif_id_fkey" FOREIGN KEY ("associatif_id") REFERENCES "documents_associatifs"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "partages_documents" ADD CONSTRAINT "partages_documents_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "partages_documents" ADD CONSTRAINT "partages_documents_personnel_id_fkey" FOREIGN KEY ("personnel_id") REFERENCES "documents_personnels"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "partages_documents" ADD CONSTRAINT "partages_documents_associatif_id_fkey" FOREIGN KEY ("associatif_id") REFERENCES "documents_associatifs"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "liens_documents" ADD CONSTRAINT "liens_documents_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "liens_documents" ADD CONSTRAINT "liens_documents_personnel_a_id_fkey" FOREIGN KEY ("personnel_a_id") REFERENCES "documents_personnels"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "liens_documents" ADD CONSTRAINT "liens_documents_personnel_b_id_fkey" FOREIGN KEY ("personnel_b_id") REFERENCES "documents_personnels"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "liens_documents" ADD CONSTRAINT "liens_documents_associatif_a_id_fkey" FOREIGN KEY ("associatif_a_id") REFERENCES "documents_associatifs"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "liens_documents" ADD CONSTRAINT "liens_documents_associatif_b_id_fkey" FOREIGN KEY ("associatif_b_id") REFERENCES "documents_associatifs"("id") ON DELETE CASCADE ON UPDATE CASCADE;

