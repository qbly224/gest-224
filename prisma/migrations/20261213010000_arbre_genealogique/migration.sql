CREATE TABLE "personnes_arbre" (
    "id" TEXT NOT NULL,
    "tenant_id" TEXT NOT NULL,
    "prenom" TEXT NOT NULL,
    "nom" TEXT NOT NULL DEFAULT '',
    "est_moi" BOOLEAN NOT NULL DEFAULT false,
    "date_naissance" TIMESTAMP(3),
    "date_deces" TIMESTAMP(3),
    "notes" TEXT,
    "photo_type_mime" TEXT,
    "photo_taille_octets" INTEGER,
    "photo_contenu" BYTEA,
    "pere_id" TEXT,
    "mere_id" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "personnes_arbre_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "personnes_arbre_tenant_id_idx" ON "personnes_arbre"("tenant_id");

CREATE INDEX "personnes_arbre_pere_id_idx" ON "personnes_arbre"("pere_id");

CREATE INDEX "personnes_arbre_mere_id_idx" ON "personnes_arbre"("mere_id");

ALTER TABLE "personnes_arbre" ADD CONSTRAINT "personnes_arbre_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "personnes_arbre" ADD CONSTRAINT "personnes_arbre_pere_id_fkey" FOREIGN KEY ("pere_id") REFERENCES "personnes_arbre"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "personnes_arbre" ADD CONSTRAINT "personnes_arbre_mere_id_fkey" FOREIGN KEY ("mere_id") REFERENCES "personnes_arbre"("id") ON DELETE SET NULL ON UPDATE CASCADE;
