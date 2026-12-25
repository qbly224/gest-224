-- CreateEnum
CREATE TYPE "StatutLivraisonWebhook" AS ENUM ('en_attente', 'livree', 'echec');

-- CreateTable
CREATE TABLE "cles_api" (
    "id" TEXT NOT NULL,
    "tenant_id" TEXT NOT NULL,
    "nom" TEXT NOT NULL,
    "prefixe" TEXT NOT NULL,
    "cle_hash" TEXT NOT NULL,
    "ecriture" BOOLEAN NOT NULL DEFAULT false,
    "derniere_utilisation" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "cles_api_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "webhooks" (
    "id" TEXT NOT NULL,
    "tenant_id" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "evenements" TEXT[],
    "secret_chiffre" TEXT NOT NULL,
    "actif" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "webhooks_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "livraisons_webhooks" (
    "id" TEXT NOT NULL,
    "webhook_id" TEXT NOT NULL,
    "evenement" TEXT NOT NULL,
    "corps" TEXT NOT NULL,
    "statut" "StatutLivraisonWebhook" NOT NULL DEFAULT 'en_attente',
    "tentatives" INTEGER NOT NULL DEFAULT 0,
    "prochaine_tentative" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "code_reponse" INTEGER,
    "erreur" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "livraisons_webhooks_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "cles_api_cle_hash_key" ON "cles_api"("cle_hash");

-- CreateIndex
CREATE INDEX "cles_api_tenant_id_idx" ON "cles_api"("tenant_id");

-- CreateIndex
CREATE INDEX "webhooks_tenant_id_idx" ON "webhooks"("tenant_id");

-- CreateIndex
CREATE INDEX "livraisons_webhooks_statut_prochaine_tentative_idx" ON "livraisons_webhooks"("statut", "prochaine_tentative");

-- CreateIndex
CREATE INDEX "livraisons_webhooks_webhook_id_created_at_idx" ON "livraisons_webhooks"("webhook_id", "created_at");

-- CreateIndex
CREATE INDEX "livraisons_webhooks_created_at_idx" ON "livraisons_webhooks"("created_at");

-- AddForeignKey
ALTER TABLE "cles_api" ADD CONSTRAINT "cles_api_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "webhooks" ADD CONSTRAINT "webhooks_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "livraisons_webhooks" ADD CONSTRAINT "livraisons_webhooks_webhook_id_fkey" FOREIGN KEY ("webhook_id") REFERENCES "webhooks"("id") ON DELETE CASCADE ON UPDATE CASCADE;

