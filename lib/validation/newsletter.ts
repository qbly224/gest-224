import { z } from "zod";

export const newsletterSchema = z.object({
  email: z.string().trim().email("Adresse email invalide.").max(255),
});
