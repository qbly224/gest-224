import { z } from "zod";
import { DUREES_PARTAGE_JOURS } from "@/lib/coffre/commun";

const dateFacultative = z
  .string()
  .trim()
  .refine((v) => v === "" || /^\d{4}-\d{2}-\d{2}$/.test(v), "Date invalide.")
  .transform((v) => (v ? new Date(`${v}T00:00:00Z`) : null));

export const documentSchema = z.object({
  titre: z.string().trim().min(1, "Le titre est requis.").max(200),
  categorie: z.string().min(1),
  dateExpiration: dateFacultative,
});

export const dureePartageSchema = z.coerce
  .number()
  .refine((n) => (DUREES_PARTAGE_JOURS as readonly number[]).includes(n), "Durée invalide.");

export { dateFacultative };
