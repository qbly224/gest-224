-- Profil d'usage choisi par espace (cf. lib/profils.ts). Null : menu complet.
ALTER TABLE "tenants" ADD COLUMN IF NOT EXISTS "profil" TEXT;
