import { z } from "zod";

export const oeuvreCulturelleSchema = z.object({
  type: z.enum([
    "livre",
    "film",
    "serie",
    "podcast",
    "documentaire",
    "jeu_video",
    "musique",
    "autre",
  ]),
  titre: z.string().trim().min(1, "Le titre est requis.").max(200),
  auteur: z.string().trim().max(200).optional().or(z.literal("")),
  statut: z.enum(["a_decouvrir", "en_cours", "termine", "abandonne"]),
  note: z.coerce.number().int().min(1).max(5).optional(),
  progression: z.string().trim().max(120).optional().or(z.literal("")),
  notes: z.string().trim().max(2000).optional().or(z.literal("")),
});

export type OeuvreCulturelleInput = z.infer<typeof oeuvreCulturelleSchema>;
