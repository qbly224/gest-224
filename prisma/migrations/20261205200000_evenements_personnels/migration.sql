-- Module 02 du compte "particulier" : calendrier d'événements personnels
-- (cf. prisma/schema.prisma, EvenementPersonnel).
CREATE TABLE "evenements_personnels" (
    "id" TEXT NOT NULL,
    "tenant_id" TEXT NOT NULL,
    "titre" TEXT NOT NULL,
    "description" TEXT,
    "debut" TIMESTAMP(3) NOT NULL,
    "fin" TIMESTAMP(3),
    "lieu" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "evenements_personnels_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "evenements_personnels_tenant_id_idx" ON "evenements_personnels"("tenant_id");

ALTER TABLE "evenements_personnels" ADD CONSTRAINT "evenements_personnels_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE CASCADE ON UPDATE CASCADE;
