import { z } from "zod";

export const CATEGORIES_ASSISTANCE = ["question", "probleme", "facturation", "idee"] as const;

export const messageSchema = z
  .string()
  .trim()
  .min(1, "Le message est requis.")
  .max(4000, "4000 caractères maximum.");

export const demandeSchema = z.object({
  // Repris dans l'objet d'un email : une seule ligne.
  sujet: z
    .string()
    .transform((v) => v.replace(/\s+/g, " ").trim())
    .pipe(z.string().min(3, "Résumez votre demande en quelques mots.").max(120, "120 caractères maximum.")),
  categorie: z.enum(CATEGORIES_ASSISTANCE, { message: "Choisissez une catégorie." }),
  message: messageSchema,
});
