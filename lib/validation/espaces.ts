import { z } from "zod";
import { typeCompteSchema } from "@/lib/validation/auth";

/**
 * Création rapide d'un espace supplémentaire depuis l'application (cf.
 * lib/actions/espaces.ts, creerEspaceRapide) : contrairement à signUpSchema,
 * ne contient ni email/mot de passe ni nom/prénom - ces informations sont
 * héritées de l'identité déjà authentifiée (session en cours), jamais
 * ressaisies.
 */
export const creationEspaceSchema = z
  .object({
    typeCompte: typeCompteSchema,
    raisonSociale: z.string().trim().min(1, "Ce champ est requis.").max(200),
    siret: z
      .string()
      .trim()
      .regex(/^\d{14}$/, "Le SIRET doit contenir exactement 14 chiffres.")
      .optional()
      .or(z.literal("")),
    numeroRna: z.string().trim().max(20).optional().or(z.literal("")),
    adresseLigne1: z.string().trim().max(200).optional().or(z.literal("")),
    codePostal: z.string().trim().max(10).optional().or(z.literal("")),
    ville: z.string().trim().max(100).optional().or(z.literal("")),
    pays: z.string().trim().min(1).max(100).default("France"),
  })
  .superRefine((data, ctx) => {
    if (data.typeCompte === "entreprise" && !data.siret) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["siret"],
        message: "Le SIRET est requis pour un compte entreprise.",
      });
    }
    if (data.typeCompte !== "particulier") {
      if (!data.adresseLigne1) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["adresseLigne1"],
          message: "L'adresse est requise.",
        });
      }
      if (!data.codePostal) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["codePostal"],
          message: "Le code postal est requis.",
        });
      }
      if (!data.ville) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["ville"],
          message: "La ville est requise.",
        });
      }
    }
  });

export type CreationEspaceInput = z.infer<typeof creationEspaceSchema>;
