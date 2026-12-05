-- Nouveau type de compte "particulier" (gestion de vie personnelle), et
-- premier module associé : les tâches (cf. cahier des charges fourni par
-- l'utilisateur). Toujours gratuit et illimité (cf. lib/plans.ts).
ALTER TYPE "TypeCompte" ADD VALUE 'particulier';

CREATE TYPE "StatutTache" AS ENUM ('a_faire', 'en_cours', 'terminee');
CREATE TYPE "PrioriteTache" AS ENUM ('basse', 'normale', 'haute');

CREATE TABLE "taches" (
    "id" TEXT NOT NULL,
    "tenant_id" TEXT NOT NULL,
    "titre" TEXT NOT NULL,
    "description" TEXT,
    "echeance" TIMESTAMP(3),
    "priorite" "PrioriteTache" NOT NULL DEFAULT 'normale',
    "statut" "StatutTache" NOT NULL DEFAULT 'a_faire',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "taches_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "taches_tenant_id_idx" ON "taches"("tenant_id");

ALTER TABLE "taches" ADD CONSTRAINT "taches_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE CASCADE ON UPDATE CASCADE;
