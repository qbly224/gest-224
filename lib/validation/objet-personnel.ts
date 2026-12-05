import { z } from "zod";

export const objetPersonnelSchema = z.object({
  nom: z.string().trim().min(1, "Le nom est requis.").max(200),
  statut: z.enum(["souhaite", "achete"]),
  prix: z.coerce.number().min(0).optional(),
  dateAchat: z.string().trim().optional().or(z.literal("")),
  finGarantie: z.string().trim().optional().or(z.literal("")),
  notes: z.string().trim().max(2000).optional().or(z.literal("")),
});

export type ObjetPersonnelInput = z.infer<typeof objetPersonnelSchema>;
