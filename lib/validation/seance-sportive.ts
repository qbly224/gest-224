import { z } from "zod";

export const seanceSportiveSchema = z.object({
  activite: z.string().trim().min(1, "L'activité est requise.").max(100),
  date: z.string().trim().min(1, "La date est requise."),
  dureeMinutes: z.coerce.number().int().min(0).optional(),
  notes: z.string().trim().max(2000).optional().or(z.literal("")),
});

export type SeanceSportiveInput = z.infer<typeof seanceSportiveSchema>;
