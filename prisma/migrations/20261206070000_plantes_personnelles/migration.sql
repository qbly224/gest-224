CREATE TABLE "plantes_personnelles" (
    "id" TEXT NOT NULL,
    "tenant_id" TEXT NOT NULL,
    "nom" TEXT NOT NULL,
    "espece" TEXT,
    "emplacement" TEXT,
    "frequence_arrosage_jours" INTEGER,
    "dernier_arrosage" TIMESTAMP(3),
    "derniere_taille" TIMESTAMP(3),
    "notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "plantes_personnelles_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "plantes_personnelles_tenant_id_idx" ON "plantes_personnelles"("tenant_id");

ALTER TABLE "plantes_personnelles" ADD CONSTRAINT "plantes_personnelles_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE CASCADE ON UPDATE CASCADE;
