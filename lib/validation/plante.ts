import { z } from "zod";

export const planteSchema = z.object({
  nom: z.string().trim().min(1, "Le nom est requis.").max(200),
  espece: z.string().trim().max(200).optional().or(z.literal("")),
  emplacement: z.string().trim().max(200).optional().or(z.literal("")),
  frequenceArrosageJours: z.coerce.number().int().min(0).max(365).optional(),
  dernierArrosage: z.string().trim().optional().or(z.literal("")),
  derniereTaille: z.string().trim().optional().or(z.literal("")),
  notes: z.string().trim().max(2000).optional().or(z.literal("")),
});

export type PlanteInput = z.infer<typeof planteSchema>;
