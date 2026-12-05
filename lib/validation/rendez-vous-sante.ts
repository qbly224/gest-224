import { z } from "zod";

export const rendezVousSanteSchema = z.object({
  motif: z.string().trim().min(1, "Le motif est requis.").max(200),
  professionnel: z.string().trim().max(200).optional().or(z.literal("")),
  date: z.string().trim().min(1, "La date est requise."),
  lieu: z.string().trim().max(200).optional().or(z.literal("")),
  notes: z.string().trim().max(2000).optional().or(z.literal("")),
});

export type RendezVousSanteInput = z.infer<typeof rendezVousSanteSchema>;
