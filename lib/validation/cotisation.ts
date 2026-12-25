import { z } from "zod";
import { dateFacultative } from "@/lib/validation/date";

export const cotisationSchema = z.object({
  membreId: z.string().trim().min(1, "Le membre est requis."),
  periode: z.string().trim().min(1, "La période est requise.").max(20),
  montant: z.coerce.number().positive("Le montant doit être positif.").max(999_999),
  datePaiement: dateFacultative,
  moyenPaiement: z.string().trim().max(50).optional().or(z.literal("")),
});

export type CotisationInput = z.infer<typeof cotisationSchema>;
