-- Module 03 du compte "particulier" : notes personnelles libres (cf.
-- prisma/schema.prisma, NotePersonnelle).
CREATE TABLE "notes_personnelles" (
    "id" TEXT NOT NULL,
    "tenant_id" TEXT NOT NULL,
    "titre" TEXT NOT NULL,
    "contenu" TEXT NOT NULL,
    "epinglee" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "notes_personnelles_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "notes_personnelles_tenant_id_idx" ON "notes_personnelles"("tenant_id");

ALTER TABLE "notes_personnelles" ADD CONSTRAINT "notes_personnelles_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE CASCADE ON UPDATE CASCADE;
