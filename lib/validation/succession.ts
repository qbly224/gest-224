import { z } from "zod";

export const bienSuccessionSchema = z.object({
  nom: z.string().trim().min(1, "Le nom est requis.").max(200),
  description: z.string().trim().max(2000).optional().or(z.literal("")),
  valeurEstimee: z.coerce.number().min(0).optional(),
  documentPersonnelId: z.string().trim().optional().or(z.literal("")),
});

export type BienSuccessionInput = z.infer<typeof bienSuccessionSchema>;

export const personneConfianceSchema = z.object({
  nom: z.string().trim().min(1, "Le nom est requis.").max(200),
  role: z.enum(["notaire", "executeur_testamentaire", "heritier", "autre"]),
  telephone: z.string().trim().max(50).optional().or(z.literal("")),
  email: z.string().trim().email("Email invalide.").max(200).optional().or(z.literal("")),
  notes: z.string().trim().max(2000).optional().or(z.literal("")),
});

export type PersonneConfianceInput = z.infer<typeof personneConfianceSchema>;
