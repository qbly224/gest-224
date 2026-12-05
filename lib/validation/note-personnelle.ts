import { z } from "zod";

export const notePersonnelleSchema = z.object({
  titre: z.string().trim().min(1, "Le titre est requis.").max(200),
  contenu: z.string().trim().min(1, "Le contenu est requis.").max(10000),
  epinglee: z.boolean().default(false),
});

export type NotePersonnelleInput = z.infer<typeof notePersonnelleSchema>;
