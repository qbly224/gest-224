-- Module Bibliothèque/Culture : type "documentaire" (jusqu'ici regroupé
-- avec les podcasts/films faute de valeur dédiée) et champ de progression
-- en texte libre ("Saison 2, épisode 4", "Page 180/320"...) affiché sur les
-- cartes façon Netflix de /culture.
ALTER TYPE "TypeOeuvre" ADD VALUE 'documentaire';

ALTER TABLE "oeuvres_culturelles" ADD COLUMN "progression" TEXT;
