CREATE TYPE "SexePersonne" AS ENUM ('homme', 'femme', 'non_precise');

ALTER TABLE "personnes_arbre" ADD COLUMN "sexe" "SexePersonne" NOT NULL DEFAULT 'non_precise';

CREATE TABLE "unions_conjugales" (
    "id" TEXT NOT NULL,
    "tenant_id" TEXT NOT NULL,
    "personne_a_id" TEXT NOT NULL,
    "personne_b_id" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "unions_conjugales_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "unions_conjugales_tenant_id_idx" ON "unions_conjugales"("tenant_id");

CREATE INDEX "unions_conjugales_personne_a_id_idx" ON "unions_conjugales"("personne_a_id");

CREATE INDEX "unions_conjugales_personne_b_id_idx" ON "unions_conjugales"("personne_b_id");

ALTER TABLE "unions_conjugales" ADD CONSTRAINT "unions_conjugales_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "unions_conjugales" ADD CONSTRAINT "unions_conjugales_personne_a_id_fkey" FOREIGN KEY ("personne_a_id") REFERENCES "personnes_arbre"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "unions_conjugales" ADD CONSTRAINT "unions_conjugales_personne_b_id_fkey" FOREIGN KEY ("personne_b_id") REFERENCES "personnes_arbre"("id") ON DELETE CASCADE ON UPDATE CASCADE;
