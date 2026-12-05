-- Module 13 du compte "particulier" : rendez-vous médicaux (cf.
-- prisma/schema.prisma, RendezVousSante).
CREATE TABLE "rendez_vous_sante" (
    "id" TEXT NOT NULL,
    "tenant_id" TEXT NOT NULL,
    "motif" TEXT NOT NULL,
    "professionnel" TEXT,
    "date" TIMESTAMP(3) NOT NULL,
    "lieu" TEXT,
    "notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "rendez_vous_sante_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "rendez_vous_sante_tenant_id_idx" ON "rendez_vous_sante"("tenant_id");

ALTER TABLE "rendez_vous_sante" ADD CONSTRAINT "rendez_vous_sante_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE CASCADE ON UPDATE CASCADE;
