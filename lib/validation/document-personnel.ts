import { z } from "zod";

export const documentPersonnelSchema = z.object({
  categorie: z.enum(["identite", "sante", "finance", "logement", "vehicule", "autre"]),
  titre: z.string().trim().min(1, "Le titre est requis.").max(200),
});

export type DocumentPersonnelInput = z.infer<typeof documentPersonnelSchema>;
