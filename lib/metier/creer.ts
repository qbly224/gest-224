import "server-only";
import type { Client, Tenant } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { enregistrerAudit } from "@/lib/audit";
import { limitesEffectives } from "@/lib/plans";
import { paiementBloque, MESSAGE_PAIEMENT_BLOQUE } from "@/lib/paiement-guard";
import { compterDepensesMoisCourant } from "@/lib/comptabilite/agregats";
import { compterDocumentsMoisCourant } from "@/lib/documents/usage";
import { calculerMontantLigneHt, calculerTotaux } from "@/lib/documents/calc";
import { getNextNumero } from "@/lib/documents/numbering";
import { buildClientSnapshot, buildEmetteurSnapshot } from "@/lib/documents/snapshot";
import type { ActionState } from "@/lib/actions/types";
import type { ArticleInput } from "@/lib/validation/article";
import type { ClientInput } from "@/lib/validation/client";
import type { CotisationInput } from "@/lib/validation/cotisation";
import type { DepenseInput } from "@/lib/validation/depense";
import type { DocumentInput } from "@/lib/validation/document";
import type { DonInput } from "@/lib/validation/don";
import type { MembreInput } from "@/lib/validation/membre";

// Créations communes aux formulaires et à l'API publique : mêmes limites
// d'offre, même blocage pour impayé, même trace dans le journal. Les droits
// et la validation des champs restent à la charge de l'appelant.

/** userId est null pour une création par clé d'API. */
export type Acteur = { tenantId: string; userId: string | null };
export type Creation = { id: string } | { echec: ActionState };

export type TypeDocumentSaisi = "devis" | "bon_commande" | "bon_livraison" | "facture" | "facture_acompte";

const refus = (error: string): Creation => ({ echec: { error } });

function tracer(acteur: Acteur, action: string, entite: string, entiteId: string, details?: Record<string, unknown>) {
  return enregistrerAudit({
    ...acteur,
    action,
    entite,
    entiteId,
    details: acteur.userId ? details : { ...details, via: "api" },
  });
}

async function tenantActifOuRefus(tenantId: string): Promise<{ tenant: Tenant } | { refus: Creation }> {
  const tenant = await prisma.tenant.findUniqueOrThrow({ where: { id: tenantId } });
  return paiementBloque(tenant) ? { refus: refus(MESSAGE_PAIEMENT_BLOQUE) } : { tenant };
}

const messageLimite = (limite: number, quoi: string, plan: string) =>
  `Limite de ${limite} ${quoi} atteinte pour le plan ${plan}. Passez à un plan supérieur depuis la page Abonnement pour continuer.`;

export function champsRelance(frequence: ClientInput["relanceFrequence"]) {
  return frequence === "desactivee"
    ? { relancesActivees: false, relanceIntervalleJours: 7 }
    : { relancesActivees: true, relanceIntervalleJours: Number(frequence) };
}

export async function creerClient(acteur: Acteur, data: ClientInput): Promise<Creation> {
  const acces = await tenantActifOuRefus(acteur.tenantId);
  if ("refus" in acces) return acces.refus;
  const { limiteClients, label } = limitesEffectives(acces.tenant);
  if (limiteClients !== null) {
    const nb = await prisma.client.count({ where: { tenantId: acteur.tenantId } });
    if (nb >= limiteClients) return refus(messageLimite(limiteClients, "clients", label));
  }

  const { id } = await prisma.client.create({
    data: {
      tenantId: acteur.tenantId,
      type: data.type,
      raisonSociale: data.raisonSociale || null,
      siret: data.siret || null,
      numeroTvaIntracom: data.numeroTvaIntracom || null,
      civilite: data.civilite || null,
      nom: data.nom || null,
      prenom: data.prenom || null,
      adresseLigne1: data.adresseLigne1,
      adresseLigne2: data.adresseLigne2 || null,
      codePostal: data.codePostal,
      ville: data.ville,
      pays: data.pays,
      email: data.email || null,
      telephone: data.telephone || null,
      notes: data.notes || null,
      ...champsRelance(data.relanceFrequence),
    },
  });
  await tracer(acteur, "client.cree", "client", id);
  return { id };
}

export async function creerMembre(acteur: Acteur, data: MembreInput): Promise<Creation> {
  const acces = await tenantActifOuRefus(acteur.tenantId);
  if ("refus" in acces) return acces.refus;
  const { limiteMembres, label } = limitesEffectives(acces.tenant);
  if (limiteMembres !== null) {
    const nb = await prisma.membre.count({ where: { tenantId: acteur.tenantId } });
    if (nb >= limiteMembres) return refus(messageLimite(limiteMembres, "membres", label));
  }

  const { id } = await prisma.membre.create({
    data: {
      tenantId: acteur.tenantId,
      civilite: data.civilite || null,
      prenom: data.prenom,
      nom: data.nom,
      email: data.email || null,
      telephone: data.telephone || null,
      adresseLigne1: data.adresseLigne1 || null,
      adresseLigne2: data.adresseLigne2 || null,
      codePostal: data.codePostal || null,
      ville: data.ville || null,
      pays: data.pays || "France",
      dateAdhesion: new Date(data.dateAdhesion),
      role: data.role,
      statut: data.statut,
      notes: data.notes || null,
    },
  });
  await tracer(acteur, "membre.cree", "membre", id);
  return { id };
}

export async function creerDepense(acteur: Acteur, data: DepenseInput): Promise<Creation> {
  const acces = await tenantActifOuRefus(acteur.tenantId);
  if ("refus" in acces) return acces.refus;
  const { limiteDepensesParMois: limite, label } = limitesEffectives(acces.tenant);
  if (limite === 0) {
    return refus(
      `La comptabilité simplifiée n'est pas disponible sur le plan ${label}. Passez à un plan supérieur depuis la page Abonnement pour y accéder.`
    );
  }
  if (limite !== null && (await compterDepensesMoisCourant(acteur.tenantId)) >= limite) {
    return refus(messageLimite(limite, "dépenses par mois", label));
  }

  const { id } = await prisma.depense.create({
    data: {
      tenantId: acteur.tenantId,
      date: new Date(data.date),
      libelle: data.libelle,
      montant: data.montant,
      categorie: data.categorie || null,
    },
  });
  await tracer(acteur, "depense.creee", "depense", id, { libelle: data.libelle, montant: data.montant });
  return { id };
}

export async function creerDon(acteur: Acteur, data: DonInput): Promise<Creation> {
  const acces = await tenantActifOuRefus(acteur.tenantId);
  if ("refus" in acces) return acces.refus;

  const { id } = await prisma.don.create({
    data: {
      tenantId: acteur.tenantId,
      type: data.type,
      donateur: data.donateur,
      montant: data.montant,
      date: new Date(data.date),
      notes: data.notes || null,
    },
  });
  await tracer(acteur, "don.cree", "don", id, { donateur: data.donateur, montant: data.montant, type: data.type });
  return { id };
}

export async function creerCotisation(acteur: Acteur, data: CotisationInput): Promise<Creation> {
  const acces = await tenantActifOuRefus(acteur.tenantId);
  if ("refus" in acces) return acces.refus;
  const membre = await prisma.membre.findFirst({ where: { id: data.membreId, tenantId: acteur.tenantId } });
  if (!membre) return { echec: { fieldErrors: { membreId: ["Membre introuvable."] } } };

  const { id } = await prisma.cotisation.create({
    data: {
      tenantId: acteur.tenantId,
      membreId: membre.id,
      periode: data.periode,
      montant: data.montant,
      datePaiement: data.datePaiement ? new Date(data.datePaiement) : null,
      moyenPaiement: data.moyenPaiement || null,
    },
  });
  await tracer(acteur, "cotisation.creee", "cotisation", id, {
    membre: `${membre.prenom} ${membre.nom}`,
    periode: data.periode,
    montant: data.montant,
  });
  return { id };
}

export async function creerArticle(acteur: Acteur, data: ArticleInput): Promise<Creation> {
  const acces = await tenantActifOuRefus(acteur.tenantId);
  if ("refus" in acces) return acces.refus;

  const { id } = await prisma.article.create({
    data: {
      tenantId: acteur.tenantId,
      type: data.type,
      reference: data.reference || null,
      designation: data.designation,
      description: data.description || null,
      uniteMesure: data.uniteMesure || "unité",
      prixUnitaireHt: data.prixUnitaireHt,
      // En franchise en base, aucune TVA n'est jamais appliquée.
      tauxTva: acces.tenant.regimeTva === "franchise" ? null : data.tauxTva,
    },
  });
  await tracer(acteur, "article.cree", "article", id);
  return { id };
}

/**
 * Lignes telles qu'enregistrées. En franchise en base, aucune TVA n'est
 * jamais appliquée, quelle que soit la valeur reçue. Un article d'un autre
 * espace n'est pas rattaché.
 */
export async function preparerLignes(tenant: Pick<Tenant, "id" | "regimeTva">, saisies: DocumentInput["lignes"]) {
  const ids = saisies.flatMap((l) => l.articleId || []);
  const connus = new Set(
    ids.length === 0
      ? []
      : (await prisma.article.findMany({ where: { tenantId: tenant.id, id: { in: ids } }, select: { id: true } })).map(
          (a) => a.id
        )
  );
  const lignes = saisies.map((l) => ({ ...l, tauxTva: tenant.regimeTva === "franchise" ? null : l.tauxTva }));
  return {
    totaux: calculerTotaux(lignes),
    lignes: lignes.map((l, ordre) => ({
      ordre,
      articleId: l.articleId && connus.has(l.articleId) ? l.articleId : null,
      designation: l.designation,
      description: l.description || null,
      uniteMesure: l.uniteMesure || null,
      quantite: l.quantite,
      prixUnitaireHt: l.prixUnitaireHt,
      tauxTva: l.tauxTva,
      remisePourcentage: l.remisePourcentage,
      montantHt: calculerMontantLigneHt(l),
    })),
  };
}

/** Crée un document en brouillon : l'émettre reste une décision prise à l'écran. */
export async function creerBrouillon(acteur: Acteur, type: TypeDocumentSaisi, data: DocumentInput): Promise<Creation> {
  const { tenantId } = acteur;
  const client: Client | null = await prisma.client.findFirst({ where: { id: data.clientId, tenantId } });
  if (!client) return { echec: { fieldErrors: { clientId: ["Client introuvable."] } } };

  const acces = await tenantActifOuRefus(tenantId);
  if ("refus" in acces) return acces.refus;
  const { tenant } = acces;
  const { limiteDocumentsParMois: limite, label } = limitesEffectives(tenant);
  if (limite !== null && (await compterDocumentsMoisCourant(tenantId)) >= limite) {
    return refus(messageLimite(limite, "documents par mois", label));
  }

  const { lignes, totaux } = await preparerLignes(tenant, data.lignes);
  // Au-delà, les colonnes de montant débordent.
  if (totaux.montantTtc >= 10_000_000_000) return refus("Le total du document est trop élevé.");
  const document = await prisma.$transaction(async (tx) => {
    const numero = await getNextNumero(tx, tenantId, type);
    return tx.document.create({
      data: {
        tenantId,
        type,
        numero,
        statut: "brouillon",
        clientId: client.id,
        dateEmission: new Date(data.dateEmission),
        dateEcheance: data.dateEcheance ? new Date(data.dateEcheance) : null,
        conditionsPaiement: data.conditionsPaiement || null,
        // Mentions dues au vendeur, propres aux factures.
        tauxPenaliteRetard: type === "facture" || type === "facture_acompte" ? data.tauxPenaliteRetard ?? 10 : null,
        notes: data.notes || null,
        montantHt: totaux.montantHt,
        montantTva: totaux.montantTva,
        montantTtc: totaux.montantTtc,
        emetteurSnapshot: buildEmetteurSnapshot(tenant),
        clientSnapshot: buildClientSnapshot(client),
        createdById: acteur.userId,
        lignes: { create: lignes },
      },
      select: { id: true, numero: true },
    });
  });
  await tracer(acteur, "document.cree", type, document.id, { numero: document.numero });
  return { id: document.id };
}
