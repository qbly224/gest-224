-- CreateEnum
CREATE TYPE "StatutAssistance" AS ENUM ('ouverte', 'repondue', 'resolue');

-- AlterEnum
ALTER TYPE "RoleUtilisateur" ADD VALUE 'comptable';

-- CreateTable
CREATE TABLE "demandes_assistance" (
    "id" TEXT NOT NULL,
    "tenant_id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "sujet" TEXT NOT NULL,
    "categorie" TEXT NOT NULL,
    "statut" "StatutAssistance" NOT NULL DEFAULT 'ouverte',
    "reponse_non_lue" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "demandes_assistance_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "messages_assistance" (
    "id" TEXT NOT NULL,
    "demande_id" TEXT NOT NULL,
    "de_l_equipe" BOOLEAN NOT NULL,
    "contenu" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "messages_assistance_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "demandes_assistance_tenant_id_idx" ON "demandes_assistance"("tenant_id");

-- CreateIndex
CREATE INDEX "demandes_assistance_user_id_idx" ON "demandes_assistance"("user_id");

-- CreateIndex
CREATE INDEX "demandes_assistance_statut_idx" ON "demandes_assistance"("statut");

-- CreateIndex
CREATE INDEX "messages_assistance_demande_id_idx" ON "messages_assistance"("demande_id");

-- AddForeignKey
ALTER TABLE "demandes_assistance" ADD CONSTRAINT "demandes_assistance_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "demandes_assistance" ADD CONSTRAINT "demandes_assistance_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "messages_assistance" ADD CONSTRAINT "messages_assistance_demande_id_fkey" FOREIGN KEY ("demande_id") REFERENCES "demandes_assistance"("id") ON DELETE CASCADE ON UPDATE CASCADE;

