import { z } from "zod";
import { dateRequise } from "@/lib/validation/date";

export const depenseSchema = z.object({
  date: dateRequise("La date est requise."),
  libelle: z.string().trim().min(1, "Le libellé est requis.").max(200),
  montant: z.coerce.number().positive("Le montant doit être positif.").max(10_000_000),
  categorie: z.string().trim().max(100).optional().or(z.literal("")),
});

export type DepenseInput = z.infer<typeof depenseSchema>;
