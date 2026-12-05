import { z } from "zod";

export const contactPersonnelSchema = z.object({
  prenom: z.string().trim().min(1, "Le prénom est requis.").max(100),
  nom: z.string().trim().max(100).optional().or(z.literal("")),
  relation: z.enum(["famille", "ami", "collegue", "connaissance", "autre"]),
  email: z.string().trim().email("Adresse email invalide.").max(254).optional().or(z.literal("")),
  telephone: z.string().trim().max(30).optional().or(z.literal("")),
  dateAnniversaire: z.string().trim().optional().or(z.literal("")),
  notes: z.string().trim().max(2000).optional().or(z.literal("")),
});

export type ContactPersonnelInput = z.infer<typeof contactPersonnelSchema>;
