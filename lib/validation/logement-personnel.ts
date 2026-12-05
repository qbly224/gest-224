import { z } from "zod";

export const logementPersonnelSchema = z.object({
  nom: z.string().trim().min(1, "Le nom est requis.").max(200),
  type: z.enum(["principale", "secondaire", "locatif", "autre"]),
  adresse: z.string().trim().max(300).optional().or(z.literal("")),
  notes: z.string().trim().max(2000).optional().or(z.literal("")),
});

export type LogementPersonnelInput = z.infer<typeof logementPersonnelSchema>;
