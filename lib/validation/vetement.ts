import { z } from "zod";

export const vetementSchema = z.object({
  nom: z.string().trim().min(1, "Le nom est requis.").max(200),
  categorie: z.enum(["haut", "bas", "chaussures", "exterieur", "accessoire", "autre"]),
  taille: z.string().trim().max(50).optional().or(z.literal("")),
  couleur: z.string().trim().max(50).optional().or(z.literal("")),
  notes: z.string().trim().max(2000).optional().or(z.literal("")),
});

export type VetementInput = z.infer<typeof vetementSchema>;
