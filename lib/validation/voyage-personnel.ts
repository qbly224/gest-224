import { z } from "zod";

export const voyagePersonnelSchema = z
  .object({
    destination: z.string().trim().min(1, "La destination est requise.").max(200),
    dateDebut: z.string().trim().optional().or(z.literal("")),
    dateFin: z.string().trim().optional().or(z.literal("")),
    budget: z.coerce.number().min(0).optional(),
    statut: z.enum(["projet", "reserve", "en_cours", "termine"]),
    notes: z.string().trim().max(2000).optional().or(z.literal("")),
  })
  .superRefine((data, ctx) => {
    if (data.dateDebut && data.dateFin && new Date(data.dateFin) < new Date(data.dateDebut)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["dateFin"],
        message: "La fin ne peut pas être avant le début.",
      });
    }
  });

export type VoyagePersonnelInput = z.infer<typeof voyagePersonnelSchema>;
