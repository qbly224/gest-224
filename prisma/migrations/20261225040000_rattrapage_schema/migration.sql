-- Objets créés directement en base par le passé, sans migration : sans eux,
-- une base reconstruite depuis le code ne fonctionne pas. Définitions
-- reprises telles qu'en production. Sans effet sur une base qui les a déjà.
ALTER TABLE "tenants" ADD COLUMN IF NOT EXISTS "suggestions_masquees" TEXT[] NOT NULL DEFAULT '{}';

CREATE TABLE IF NOT EXISTS "budget_personnel_lignes" (
    "id" TEXT NOT NULL,
    "tenant_id" TEXT NOT NULL,
    "categorie" TEXT NOT NULL,
    "montant" DECIMAL(10,2) NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT now(),
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT now(),

    CONSTRAINT "budget_personnel_lignes_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "budget_personnel_lignes_tenant_id_categorie_key" UNIQUE ("tenant_id", "categorie"),
    CONSTRAINT "budget_personnel_lignes_tenant_id_fkey"
        FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS "budget_personnel_lignes_tenant_id_idx" ON "budget_personnel_lignes"("tenant_id");

CREATE TABLE IF NOT EXISTS "abonnes_newsletter" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT now(),

    CONSTRAINT "abonnes_newsletter_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "abonnes_newsletter_email_key" UNIQUE ("email")
);
