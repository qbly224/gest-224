import "server-only";
import type { Prisma, TypeCompte } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { nomAffichageClientSnapshot, type ClientSnapshot } from "@/lib/documents/snapshot";
import { jourDe } from "@/lib/jour";

/** Les seuls documents commerciaux visibles par un comptable. */
export const PIECES_DE_VENTE = {
  type: { in: ["facture", "facture_acompte", "facture_avoir"] },
  statut: { not: "brouillon" },
} satisfies Prisma.DocumentWhereInput;

export type Periode = { debut: string; fin: string };

const JOUR = /^\d{4}-\d{2}-\d{2}$/;

function jourValide(valeur: unknown): valeur is string {
  if (typeof valeur !== "string" || !JOUR.test(valeur)) return false;
  const date = new Date(`${valeur}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(valeur);
}

/** Période demandée, ou l'année en cours si elle est absente ou incohérente. */
export function lirePeriode(debut: unknown, fin: unknown, aujourdhui = jourDe(new Date())): Periode {
  if (jourValide(debut) && jourValide(fin) && debut <= fin) return { debut, fin };
  const annee = aujourdhui.slice(0, 4);
  return { debut: `${annee}-01-01`, fin: `${annee}-12-31` };
}

// Mêmes bornes que l'export FEC, pour que les deux donnent les mêmes totaux.
function bornes({ debut, fin }: Periode) {
  return { gte: new Date(`${debut}T00:00:00Z`), lte: new Date(`${fin}T23:59:59.999Z`) };
}

export type Encaissement = {
  id: string;
  date: Date;
  nature: "vente" | "cotisation" | "don" | "subvention";
  tiers: string;
  piece: string;
  // Facture correspondante, pour ouvrir son PDF.
  documentId?: string;
  montant: number;
};

/** Tout ce qu'un comptable peut lire d'un espace sur une période. */
export async function lireComptabilite(
  tenant: { id: string; typeCompte: TypeCompte },
  periode: Periode
) {
  const tenantId = tenant.id;
  const dates = bornes(periode);
  const association = tenant.typeCompte === "association";

  const [documents, recettes, cotisations, dons, depenses] = await Promise.all([
    prisma.document.findMany({
      where: { tenantId, ...PIECES_DE_VENTE, dateEmission: dates },
      select: {
        id: true,
        type: true,
        numero: true,
        statut: true,
        dateEmission: true,
        clientSnapshot: true,
        montantHt: true,
        montantTva: true,
        montantTtc: true,
      },
      orderBy: [{ dateEmission: "asc" }, { numero: "asc" }],
    }),
    prisma.recette.findMany({
      where: { tenantId, datePaiement: dates },
      select: {
        id: true,
        montant: true,
        datePaiement: true,
        document: { select: { id: true, numero: true, clientSnapshot: true } },
      },
    }),
    association
      ? prisma.cotisation.findMany({
          where: { tenantId, datePaiement: dates },
          select: {
            id: true,
            montant: true,
            datePaiement: true,
            periode: true,
            membre: { select: { prenom: true, nom: true } },
          },
        })
      : [],
    association
      ? prisma.don.findMany({
          where: { tenantId, date: dates },
          select: { id: true, type: true, donateur: true, montant: true, date: true },
        })
      : [],
    prisma.depense.findMany({
      where: { tenantId, date: dates },
      select: {
        id: true,
        date: true,
        libelle: true,
        categorie: true,
        montant: true,
        piecesJointes: { select: { id: true, nomFichier: true } },
      },
      orderBy: { date: "asc" },
    }),
  ]);

  const client = (snapshot: Prisma.JsonValue) =>
    nomAffichageClientSnapshot(snapshot as unknown as ClientSnapshot);

  const encaissements: Encaissement[] = [
    ...recettes.map((r) => ({
      id: r.id,
      date: r.datePaiement,
      nature: "vente" as const,
      tiers: client(r.document.clientSnapshot),
      piece: r.document.numero,
      documentId: r.document.id,
      montant: Number(r.montant),
    })),
    ...cotisations.map((c) => ({
      id: c.id,
      date: c.datePaiement!,
      nature: "cotisation" as const,
      tiers: `${c.membre.prenom} ${c.membre.nom}`,
      piece: c.periode,
      montant: Number(c.montant),
    })),
    ...dons.map((d) => ({
      id: d.id,
      date: d.date,
      nature: d.type === "subvention" ? ("subvention" as const) : ("don" as const),
      tiers: d.donateur,
      piece: "",
      montant: Number(d.montant),
    })),
  ].sort((a, b) => a.date.getTime() - b.date.getTime());

  // En centimes : une somme de décimaux en virgule flottante finit par dériver.
  const total = (montants: number[]) => montants.reduce((s, m) => s + Math.round(m * 100), 0) / 100;
  const totalEncaisse = total(encaissements.map((e) => e.montant));
  const totalDepense = total(depenses.map((d) => Number(d.montant)));

  return {
    ventes: documents.map(({ clientSnapshot, montantHt, montantTva, montantTtc, ...d }) => ({
      ...d,
      client: client(clientSnapshot),
      ht: Number(montantHt),
      tva: Number(montantTva),
      ttc: Number(montantTtc),
    })),
    encaissements,
    depenses: depenses.map((d) => ({ ...d, montant: Number(d.montant) })),
    totalEncaisse,
    totalDepense,
    solde: total([totalEncaisse, -totalDepense]),
  };
}
