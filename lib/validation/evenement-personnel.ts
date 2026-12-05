import { z } from "zod";

export const evenementPersonnelSchema = z
  .object({
    titre: z.string().trim().min(1, "Le titre est requis.").max(200),
    debut: z.string().trim().min(1, "La date de début est requise."),
    fin: z.string().trim().optional().or(z.literal("")),
    lieu: z.string().trim().max(200).optional().or(z.literal("")),
    description: z.string().trim().max(2000).optional().or(z.literal("")),
  })
  .superRefine((data, ctx) => {
    if (data.fin && new Date(data.fin) < new Date(data.debut)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["fin"],
        message: "La fin ne peut pas être avant le début.",
      });
    }
  });

export type EvenementPersonnelInput = z.infer<typeof evenementPersonnelSchema>;
