import { z } from "zod";

export const personneArbreSchema = z.object({
  prenom: z.string().trim().min(1, "Le prénom est requis.").max(100),
  nom: z.string().trim().max(100).optional().or(z.literal("")),
  dateNaissance: z.string().trim().optional().or(z.literal("")),
  dateDeces: z.string().trim().optional().or(z.literal("")),
  notes: z.string().trim().max(2000).optional().or(z.literal("")),
});

export type PersonneArbreInput = z.infer<typeof personneArbreSchema>;
