-- Module 11 du compte "particulier" : séances sportives simples (cf.
-- prisma/schema.prisma, SeanceSportive).
CREATE TABLE "seances_sportives" (
    "id" TEXT NOT NULL,
    "tenant_id" TEXT NOT NULL,
    "activite" TEXT NOT NULL,
    "date" TIMESTAMP(3) NOT NULL,
    "duree_minutes" INTEGER,
    "notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "seances_sportives_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "seances_sportives_tenant_id_idx" ON "seances_sportives"("tenant_id");

ALTER TABLE "seances_sportives" ADD CONSTRAINT "seances_sportives_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE CASCADE ON UPDATE CASCADE;
