import { z } from "zod";

export const suiviCycleSchema = z
  .object({
    dateDebut: z.string().trim().min(1, "La date de début est requise."),
    dateFin: z.string().trim().optional().or(z.literal("")),
    intensite: z.enum(["legere", "moyenne", "forte"]).optional().or(z.literal("")),
    symptomes: z.string().trim().max(2000).optional().or(z.literal("")),
    humeur: z.string().trim().max(500).optional().or(z.literal("")),
    notes: z.string().trim().max(2000).optional().or(z.literal("")),
  })
  .superRefine((data, ctx) => {
    if (data.dateFin && new Date(data.dateFin) < new Date(data.dateDebut)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["dateFin"],
        message: "La fin ne peut pas être avant le début.",
      });
    }
  });

export type SuiviCycleInput = z.infer<typeof suiviCycleSchema>;
