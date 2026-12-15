import { z } from "zod";

export const regimeTvaSchema = z.enum(["normal", "franchise"]);
// "pro" retiré de la vente (cf. lib/plans.ts) : plus accepté en entrée,
// même si la valeur reste dans l'enum Prisma pour les tenants existants.
export const planSchema = z.enum(["gratuit", "starter"]);
export const typeCompteSchema = z.enum(["entreprise", "association", "particulier"]);

export const signUpSchema = z
  .object({
    typeCompte: typeCompteSchema.default("entreprise"),

    // Entreprise, association ou nom de l'espace personnel - "raisonSociale"
    // sert de nom dans les trois cas (cf. prisma/schema.prisma,
    // Tenant.raisonSociale).
    raisonSociale: z.string().trim().min(1, "Ce champ est requis.").max(200),
    plan: planSchema.default("gratuit"),
    // Requis uniquement pour un compte entreprise (cf. superRefine
    // ci-dessous) - une association loi 1901 n'a pas toujours de SIRET, un
    // particulier n'en a jamais.
    siret: z
      .string()
      .trim()
      .regex(/^\d{14}$/, "Le SIRET doit contenir exactement 14 chiffres.")
      .optional()
      .or(z.literal("")),
    numeroRna: z.string().trim().max(20).optional().or(z.literal("")),
    regimeTva: regimeTvaSchema.optional(),
    // Requis uniquement pour entreprise/association (cf. superRefine) - un
    // compte particulier n'a pas d'adresse fiscale à déclarer.
    adresseLigne1: z.string().trim().max(200).optional().or(z.literal("")),
    adresseLigne2: z.string().trim().max(200).optional(),
    codePostal: z.string().trim().max(10).optional().or(z.literal("")),
    ville: z.string().trim().max(100).optional().or(z.literal("")),
    pays: z.string().trim().min(1).max(100).default("France"),

    // Compte utilisateur
    nom: z.string().trim().min(1, "Le nom est requis.").max(100),
    prenom: z.string().trim().min(1, "Le prénom est requis.").max(100),
    email: z.string().trim().email("Adresse email invalide.").max(254),
    // bcrypt ignore silencieusement tout au-delà de 72 octets : borner ici
    // rend la limite explicite plutôt que de laisser deviner un mot de passe
    // tronqué sans le savoir.
    password: z
      .string()
      .min(8, "Le mot de passe doit contenir au moins 8 caractères.")
      .max(72, "Le mot de passe ne peut pas dépasser 72 caractères."),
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

export type SignUpInput = z.infer<typeof signUpSchema>;

export const loginSchema = z.object({
  email: z.string().trim().email("Adresse email invalide.").max(254),
  password: z.string().min(1, "Le mot de passe est requis.").max(72),
});

export type LoginInput = z.infer<typeof loginSchema>;

export const demandeResetSchema = z.object({
  email: z.string().trim().email("Adresse email invalide.").max(254),
});

export const reinitialiserMotDePasseSchema = z.object({
  token: z.string().trim().min(1),
  password: z
    .string()
    .min(8, "Le mot de passe doit contenir au moins 8 caractères.")
    .max(72, "Le mot de passe ne peut pas dépasser 72 caractères."),
});
