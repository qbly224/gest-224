// Quelles données d'un espace partent dans l'export complet, et comment les
// filtrer. Construit à partir du schéma Prisma : un nouveau modèle est
// exporté automatiquement, ou fait échouer l'export tant qu'on n'a pas
// décidé de son sort.
import { Prisma } from "@prisma/client";

// Données techniques ou propres à la plateforme, pas à l'espace.
export const MODELES_EXCLUS = new Set([
  "ResetMotDePasse",
  "PageView",
  "AbonneNewsletter",
  "JobEmail",
  "LivraisonWebhook",
  // Échanges personnels entre un membre et l'équipe UniGest : le propriétaire
  // de l'espace n'a pas à lire ceux des autres.
  "DemandeAssistance",
  "MessageAssistance",
]);

export const CHAMPS_EXCLUS: Record<string, string[]> = {
  User: ["passwordHash", "totpSecret", "totpBackupCodes"],
  Tenant: ["stripeCustomerId", "stripeSubscriptionId"],
  // Dérivé du fichier, qui est déjà exporté.
  DocumentPersonnel: ["texte"],
  DocumentAssociatif: ["texte"],
  PartageDocument: ["jetonHash"],
  CleApi: ["cleHash"],
  PointWebhook: ["secretChiffre"],
};

export function planExport(tenantId: string): { modele: string; where: object }[] {
  const modeles = Prisma.dmmf.datamodel.models;
  const aTenantId = (nom: string) =>
    modeles.find((m) => m.name === nom)!.fields.some((f) => f.name === "tenantId");

  return modeles
    .filter((m) => !MODELES_EXCLUS.has(m.name))
    .map((m) => {
      if (m.name === "Tenant") return { modele: m.name, where: { id: tenantId } };
      if (aTenantId(m.name)) return { modele: m.name, where: { tenantId } };
      // Table enfant (ex. lignes d'un document) : filtrée par son parent.
      const parent = m.fields.find(
        (f) => f.kind === "object" && f.isRequired && f.relationFromFields?.length && aTenantId(f.type)
      );
      if (!parent) throw new Error(`Export complet : modèle ${m.name} sans lien avec un espace.`);
      return { modele: m.name, where: { [parent.name]: { tenantId } } };
    });
}
