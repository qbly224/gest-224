import { z } from "zod";

export const automatisationSchema = z.object({
  nom: z.string().trim().min(1, "Le nom est requis.").max(200),
  declencheur: z.enum([
    "echeance_tache",
    "echeance_objectif",
    "assurance_vehicule",
    "controle_technique_vehicule",
    "depart_voyage",
  ]),
  joursAvant: z.coerce.number().int().min(0).max(90),
});

export type AutomatisationInput = z.infer<typeof automatisationSchema>;
