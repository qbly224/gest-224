CREATE TYPE "TypeActifPatrimonial" AS ENUM ('epargne', 'placement', 'immobilier', 'autre');

CREATE TABLE "actifs_patrimoniaux" (
    "id" TEXT NOT NULL,
    "tenant_id" TEXT NOT NULL,
    "nom" TEXT NOT NULL,
    "type" "TypeActifPatrimonial" NOT NULL DEFAULT 'epargne',
    "valeur_actuelle" DECIMAL(12,2),
    "notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "actifs_patrimoniaux_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "valeurs_historique_patrimoine" (
    "id" TEXT NOT NULL,
    "actif_id" TEXT NOT NULL,
    "date" TIMESTAMP(3) NOT NULL,
    "valeur" DECIMAL(12,2) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "valeurs_historique_patrimoine_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "actifs_patrimoniaux_tenant_id_idx" ON "actifs_patrimoniaux"("tenant_id");

CREATE INDEX "valeurs_historique_patrimoine_actif_id_idx" ON "valeurs_historique_patrimoine"("actif_id");

ALTER TABLE "actifs_patrimoniaux" ADD CONSTRAINT "actifs_patrimoniaux_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "valeurs_historique_patrimoine" ADD CONSTRAINT "valeurs_historique_patrimoine_actif_id_fkey" FOREIGN KEY ("actif_id") REFERENCES "actifs_patrimoniaux"("id") ON DELETE CASCADE ON UPDATE CASCADE;
