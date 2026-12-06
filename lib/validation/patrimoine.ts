import { z } from "zod";

export const actifPatrimonialSchema = z.object({
  nom: z.string().trim().min(1, "Le nom est requis.").max(200),
  type: z.enum(["epargne", "placement", "immobilier", "autre"]),
  valeurActuelle: z.coerce.number().min(0).optional(),
  notes: z.string().trim().max(2000).optional().or(z.literal("")),
});

export type ActifPatrimonialInput = z.infer<typeof actifPatrimonialSchema>;

export const valeurHistoriqueSchema = z.object({
  date: z.string().trim().min(1, "La date est requise."),
  valeur: z.coerce.number().min(0, "La valeur est requise."),
});

export type ValeurHistoriqueInput = z.infer<typeof valeurHistoriqueSchema>;
