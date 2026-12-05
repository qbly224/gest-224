import { z } from "zod";

export const etapeParcoursSchema = z
  .object({
    type: z.enum(["emploi", "formation", "certification"]),
    titre: z.string().trim().min(1, "Le titre est requis.").max(200),
    organisation: z.string().trim().max(200).optional().or(z.literal("")),
    dateDebut: z.string().trim().optional().or(z.literal("")),
    dateFin: z.string().trim().optional().or(z.literal("")),
    description: z.string().trim().max(2000).optional().or(z.literal("")),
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

export type EtapeParcoursInput = z.infer<typeof etapeParcoursSchema>;
