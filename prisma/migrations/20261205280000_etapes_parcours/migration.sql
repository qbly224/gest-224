-- Module 10 du compte "particulier" : carrière et formation fusionnées
-- en une timeline (cf. prisma/schema.prisma, EtapeParcours).
CREATE TYPE "TypeEtapeParcours" AS ENUM ('emploi', 'formation', 'certification');

CREATE TABLE "etapes_parcours" (
    "id" TEXT NOT NULL,
    "tenant_id" TEXT NOT NULL,
    "type" "TypeEtapeParcours" NOT NULL DEFAULT 'emploi',
    "titre" TEXT NOT NULL,
    "organisation" TEXT,
    "date_debut" TIMESTAMP(3),
    "date_fin" TIMESTAMP(3),
    "description" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "etapes_parcours_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "etapes_parcours_tenant_id_idx" ON "etapes_parcours"("tenant_id");

ALTER TABLE "etapes_parcours" ADD CONSTRAINT "etapes_parcours_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE CASCADE ON UPDATE CASCADE;
