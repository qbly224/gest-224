import { z } from "zod";

export const tacheSchema = z.object({
  titre: z.string().trim().min(1, "Le titre est requis.").max(200),
  description: z.string().trim().max(2000).optional().or(z.literal("")),
  echeance: z.string().trim().optional().or(z.literal("")),
  priorite: z.enum(["basse", "normale", "haute"]),
  statut: z.enum(["a_faire", "en_cours", "terminee"]),
});

export type TacheInput = z.infer<typeof tacheSchema>;
