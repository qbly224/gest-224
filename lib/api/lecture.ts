import "server-only";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { jourDe } from "@/lib/jour";
import type { NomRessource } from "@/lib/api/catalogue";

// Lecture des données exposées par l'API et envoyées aux webhooks. Chaque
// requête porte l'espace de la clé : aucune ne peut lire celui d'un autre.

export type Objet = { id: string } & Record<string, unknown>;
type Requete = {
  where?: Record<string, unknown>;
  take?: number;
  cursor?: { id: string };
  skip?: number;
};
type Lecteur = (tenantId: string, requete: Requete) => Promise<Objet[]>;

const nombre = (v: Prisma.Decimal) => Number(v);
const nombreOuNul = (v: Prisma.Decimal | null) => (v === null ? null : Number(v));
const jourOuNul = (d: Date | null) => (d ? jourDe(d) : null);
const ordre = [{ createdAt: "desc" as const }, { id: "desc" as const }];

// `tenantId` en dernier : un filtre ne peut pas le remplacer.
const lireAvec = (tenantId: string, { where, ...reste }: Requete) => ({
  ...reste,
  where: { ...where, tenantId },
  orderBy: ordre,
});

const LECTEURS: Record<NomRessource, Lecteur> = {
  clients: async (tenantId, r) =>
    (await prisma.client.findMany(lireAvec(tenantId, r))).map((c) => ({
      id: c.id,
      type: c.type,
      raisonSociale: c.raisonSociale,
      siret: c.siret,
      numeroTvaIntracom: c.numeroTvaIntracom,
      civilite: c.civilite,
      nom: c.nom,
      prenom: c.prenom,
      adresseLigne1: c.adresseLigne1,
      adresseLigne2: c.adresseLigne2,
      codePostal: c.codePostal,
      ville: c.ville,
      pays: c.pays,
      email: c.email,
      telephone: c.telephone,
      notes: c.notes,
      relanceFrequence: c.relancesActivees ? String(c.relanceIntervalleJours) : "desactivee",
      actif: c.actif,
      creeLe: c.createdAt,
    })),
  articles: async (tenantId, r) =>
    (await prisma.article.findMany(lireAvec(tenantId, r))).map((a) => ({
      id: a.id,
      type: a.type,
      reference: a.reference,
      designation: a.designation,
      description: a.description,
      uniteMesure: a.uniteMesure,
      prixUnitaireHt: nombre(a.prixUnitaireHt),
      tauxTva: nombreOuNul(a.tauxTva),
      actif: a.actif,
      creeLe: a.createdAt,
    })),
  documents: async (tenantId, r) =>
    (
      await prisma.document.findMany({
        ...lireAvec(tenantId, r),
        include: { lignes: { orderBy: { ordre: "asc" } } },
      })
    ).map((d) => ({
      id: d.id,
      type: d.type,
      numero: d.numero,
      statut: d.statut,
      clientId: d.clientId,
      documentOrigineId: d.refDocumentId,
      dateEmission: jourDe(d.dateEmission),
      dateEcheance: jourOuNul(d.dateEcheance),
      conditionsPaiement: d.conditionsPaiement,
      tauxPenaliteRetard: nombreOuNul(d.tauxPenaliteRetard),
      notes: d.notes,
      lignes: d.lignes.map((l) => ({
        articleId: l.articleId,
        designation: l.designation,
        description: l.description,
        uniteMesure: l.uniteMesure,
        quantite: nombre(l.quantite),
        prixUnitaireHt: nombre(l.prixUnitaireHt),
        tauxTva: nombreOuNul(l.tauxTva),
        remisePourcentage: nombre(l.remisePourcentage),
        montantHt: nombre(l.montantHt),
      })),
      montantHt: nombre(d.montantHt),
      montantTva: nombre(d.montantTva),
      montantTtc: nombre(d.montantTtc),
      envoyeLe: d.envoyeAt,
      payeLe: d.payeAt,
      creeLe: d.createdAt,
    })),
  recettes: async (tenantId, r) =>
    (await prisma.recette.findMany(lireAvec(tenantId, r))).map((x) => ({
      id: x.id,
      documentId: x.documentId,
      montant: nombre(x.montant),
      datePaiement: jourDe(x.datePaiement),
      creeLe: x.createdAt,
    })),
  depenses: async (tenantId, r) =>
    (await prisma.depense.findMany(lireAvec(tenantId, r))).map((d) => ({
      id: d.id,
      date: jourDe(d.date),
      libelle: d.libelle,
      montant: nombre(d.montant),
      categorie: d.categorie,
      creeLe: d.createdAt,
    })),
  membres: async (tenantId, r) =>
    (await prisma.membre.findMany(lireAvec(tenantId, r))).map((m) => ({
      id: m.id,
      civilite: m.civilite,
      prenom: m.prenom,
      nom: m.nom,
      email: m.email,
      telephone: m.telephone,
      adresseLigne1: m.adresseLigne1,
      adresseLigne2: m.adresseLigne2,
      codePostal: m.codePostal,
      ville: m.ville,
      pays: m.pays,
      dateAdhesion: jourDe(m.dateAdhesion),
      role: m.role,
      statut: m.statut,
      notes: m.notes,
      creeLe: m.createdAt,
    })),
  cotisations: async (tenantId, r) =>
    (await prisma.cotisation.findMany(lireAvec(tenantId, r))).map((c) => ({
      id: c.id,
      membreId: c.membreId,
      periode: c.periode,
      montant: nombre(c.montant),
      datePaiement: jourOuNul(c.datePaiement),
      moyenPaiement: c.moyenPaiement,
      creeLe: c.createdAt,
    })),
  dons: async (tenantId, r) =>
    (await prisma.don.findMany(lireAvec(tenantId, r))).map((d) => ({
      id: d.id,
      type: d.type,
      donateur: d.donateur,
      montant: nombre(d.montant),
      date: jourDe(d.date),
      notes: d.notes,
      creeLe: d.createdAt,
    })),
};

export async function lireUn(ressource: NomRessource, tenantId: string, id: string): Promise<Objet | null> {
  const [objet] = await LECTEURS[ressource](tenantId, { where: { id }, take: 1 });
  return objet ?? null;
}

/** Une page, du plus récent au plus ancien. `suivant` est null sur la dernière. */
export async function lirePage(
  ressource: NomRessource,
  tenantId: string,
  { where, limite, apres }: { where: Record<string, unknown>; limite: number; apres?: string }
): Promise<{ donnees: Objet[]; suivant: string | null }> {
  const lignes = await LECTEURS[ressource](tenantId, {
    where,
    take: limite + 1,
    ...(apres ? { cursor: { id: apres }, skip: 1 } : {}),
  });
  const donnees = lignes.slice(0, limite);
  return { donnees, suivant: lignes.length > limite ? donnees[limite - 1].id : null };
}
