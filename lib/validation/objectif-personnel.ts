import { z } from "zod";

export const objectifPersonnelSchema = z.object({
  titre: z.string().trim().min(1, "Le titre est requis.").max(200),
  description: z.string().trim().max(2000).optional().or(z.literal("")),
  echeance: z.string().trim().optional().or(z.literal("")),
  statut: z.enum(["en_cours", "atteint", "abandonne"]),
  progression: z.coerce.number().int().min(0).max(100),
});

export type ObjectifPersonnelInput = z.infer<typeof objectifPersonnelSchema>;
