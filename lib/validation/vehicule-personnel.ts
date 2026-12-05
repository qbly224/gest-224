import { z } from "zod";

export const vehiculePersonnelSchema = z.object({
  marque: z.string().trim().min(1, "La marque est requise.").max(100),
  modele: z.string().trim().min(1, "Le modèle est requis.").max(100),
  immatriculation: z.string().trim().max(20).optional().or(z.literal("")),
  kilometrage: z.coerce.number().int().min(0).optional(),
  dateAssurance: z.string().trim().optional().or(z.literal("")),
  dateControleTechnique: z.string().trim().optional().or(z.literal("")),
  notes: z.string().trim().max(2000).optional().or(z.literal("")),
});

export type VehiculePersonnelInput = z.infer<typeof vehiculePersonnelSchema>;
