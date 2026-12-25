import "server-only";
import type { RoleUtilisateur, TypeCompte } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { peutAcceder } from "@/lib/permissions-shared";
import { CHEMIN, coffreDe } from "@/lib/coffre/commun";
import { decalerJour, jourDe, jourSaisi } from "@/lib/jour";
import { depassementProbable, joursCharges, retardHabituel } from "@/lib/anticipation-regles";
import { nomAffichageClientSnapshot, type ClientSnapshot } from "@/lib/documents/snapshot";

export type Anticipation = {
  id: string;
  href: string;
} & (
  | { type: "paiementTardif"; numero: string; client: string; factures: number; jours: number; jour: string }
  | { type: "chantierNonCommence"; titre: string; jour: string }
  | { type: "documentExpire"; titre: string; jour: string }
  | { type: "journeeChargee"; jour: string; nombre: number }
  | { type: "budgetMois" | "budgetAnnee"; categorie: string; prevu: number; budget: number }
);

const MAX_PAR_TYPE = 3;

export async function obtenirAnticipations(
  espace: { tenantId: string; typeCompte: TypeCompte; role: RoleUtilisateur },
  maintenant = new Date()
): Promise<Anticipation[]> {
  const { tenantId, typeCompte, role } = espace;
  const aujourdhui = jourDe(maintenant);
  const dans14Jours = decalerJour(aujourdhui, 14);
  const borne = new Date(`${decalerJour(aujourdhui, 15)}T00:00:00Z`);
  const depuisHier = new Date(maintenant.getTime() - 24 * 3600_000);
  const aVenir = (date: Date | null, limite = dans14Jours) =>
    date !== null && jourDe(date) >= aujourdhui && jourDe(date) <= limite;
  const resultats: Anticipation[] = [];

  // Au-delà des 7 jours déjà listés par Aujourd'hui, jusqu'à 30 jours.
  if (typeCompte === "particulier" || peutAcceder(role, "documents")) {
    const filtre = {
      where: {
        tenantId,
        dateExpiration: {
          gte: new Date(`${decalerJour(aujourdhui, 8)}T00:00:00Z`),
          lt: new Date(`${decalerJour(aujourdhui, 31)}T00:00:00Z`),
        },
      },
      select: { id: true, titre: true, dateExpiration: true },
      orderBy: { dateExpiration: "asc" as const },
      take: MAX_PAR_TYPE,
    };
    const documents =
      typeCompte === "particulier"
        ? await prisma.documentPersonnel.findMany(filtre)
        : await prisma.documentAssociatif.findMany(filtre);
    for (const d of documents) {
      resultats.push({
        id: `document-${d.id}`,
        type: "documentExpire",
        href: `${CHEMIN[coffreDe(typeCompte)]}/${d.id}`,
        titre: d.titre,
        jour: jourSaisi(d.dateExpiration!),
      });
    }
  }

  if (typeCompte === "entreprise") {
    const [ouvertes, chantiers] = await Promise.all([
      prisma.document.findMany({
        where: {
          tenantId,
          type: { in: ["facture", "facture_acompte"] },
          statut: { in: ["envoye", "payee_partiellement"] },
          dateEcheance: { gte: depuisHier, lte: borne },
        },
        orderBy: { dateEcheance: "asc" },
      }),
      prisma.chantier.findMany({
        where: { tenantId, statut: { in: ["a_faire", "en_cours"] }, dateEcheance: { gte: depuisHier, lte: borne } },
        orderBy: { dateEcheance: "asc" },
      }),
    ]);

    const aRisque = ouvertes.filter((f) => aVenir(f.dateEcheance));
    if (aRisque.length > 0) {
      const payees = await prisma.document.findMany({
        where: {
          tenantId,
          clientId: { in: aRisque.map((f) => f.clientId) },
          type: { in: ["facture", "facture_acompte"] },
          statut: "payee",
          payeAt: { not: null },
          dateEcheance: { not: null },
        },
        select: { clientId: true, payeAt: true, dateEcheance: true },
        orderBy: { payeAt: "desc" },
      });
      let nombre = 0;
      for (const f of aRisque) {
        // Les dix derniers paiements : l'habitude récente du client.
        const historique = payees
          .filter((p) => p.clientId === f.clientId)
          .slice(0, 10)
          .map((p) => ({ dateEcheance: p.dateEcheance!, payeAt: p.payeAt! }));
        const retard = retardHabituel(historique);
        if (!retard || nombre++ >= MAX_PAR_TYPE) continue;
        resultats.push({
          id: `paiement-${f.id}`,
          type: "paiementTardif",
          href: `${f.type === "facture" ? "/factures" : "/factures-acompte"}/${f.id}`,
          numero: f.numero,
          client: nomAffichageClientSnapshot(f.clientSnapshot as unknown as ClientSnapshot),
          jour: jourDe(f.dateEcheance!),
          ...retard,
        });
      }
    }

    const dans7Jours = decalerJour(aujourdhui, 7);
    for (const c of chantiers
      .filter((c) => c.statut === "a_faire" && aVenir(c.dateEcheance, dans7Jours))
      .slice(0, MAX_PAR_TYPE)) {
      resultats.push({
        id: `chantier-${c.id}`,
        type: "chantierNonCommence",
        href: `/chantiers/${c.id}`,
        titre: c.titre,
        jour: jourDe(c.dateEcheance!),
      });
    }

    const echeances = chantiers.filter((c) => aVenir(c.dateEcheance)).map((c) => jourDe(c.dateEcheance!));
    for (const j of joursCharges(echeances, 3).slice(0, MAX_PAR_TYPE)) {
      resultats.push({ id: `charge-${j.jour}`, type: "journeeChargee", href: "/chantiers", ...j });
    }
    return resultats;
  }

  if (typeCompte === "particulier") {
    const [taches, evenements, rendezVous, budgets] = await Promise.all([
      prisma.tache.findMany({
        where: { tenantId, statut: { not: "terminee" }, echeance: { gte: depuisHier, lte: borne } },
        select: { echeance: true },
      }),
      prisma.evenementPersonnel.findMany({
        where: { tenantId, debut: { gte: depuisHier, lte: borne } },
        select: { debut: true },
      }),
      prisma.rendezVousSante.findMany({
        where: { tenantId, date: { gte: depuisHier, lte: borne } },
        select: { date: true },
      }),
      prisma.budgetPersonnelLigne.findMany({ where: { tenantId } }),
    ]);
    const jours = [
      ...taches.map((t) => jourDe(t.echeance!)),
      ...evenements.map((e) => jourSaisi(e.debut)),
      ...rendezVous.map((r) => jourSaisi(r.date)),
    ].filter((j) => j >= aujourdhui && j <= dans14Jours);
    for (const j of joursCharges(jours, 4).slice(0, MAX_PAR_TYPE)) {
      resultats.push({ id: `charge-${j.jour}`, type: "journeeChargee", href: "/calendrier", ...j });
    }

    if (budgets.length > 0) {
      const [annee, mois, jour] = aujourdhui.split("-").map(Number);
      const depenses = await prisma.depense.findMany({
        where: { tenantId, date: { gte: new Date(Date.UTC(annee, mois - 1, 1) - 36 * 3600_000) } },
        select: { montant: true, date: true, categorie: true },
      });
      const duMois = depenses.filter((d) => jourDe(d.date).startsWith(aujourdhui.slice(0, 7)) && jourDe(d.date) <= aujourdhui);
      const partEcoulee = jour / new Date(Date.UTC(annee, mois, 0)).getUTCDate();
      for (const b of budgets) {
        const montants = duMois.filter((d) => (d.categorie || "Non catégorisé") === b.categorie).map((d) => Number(d.montant));
        const prevu = depassementProbable(montants, Number(b.montant), partEcoulee);
        if (prevu !== null) {
          resultats.push({ id: `budget-${b.id}`, type: "budgetMois", href: "/depenses", categorie: b.categorie, prevu, budget: Number(b.montant) });
        }
      }
    }
    return resultats;
  }

  if (peutAcceder(role, "budget")) {
    const annee = Number(aujourdhui.slice(0, 4));
    const debut = Date.UTC(annee, 0, 1);
    const [lignes, depenses] = await Promise.all([
      prisma.ligneBudget.findMany({ where: { tenantId, annee, type: "depense" } }),
      prisma.depense.findMany({
        where: { tenantId, date: { gte: new Date(debut), lte: maintenant } },
        select: { montant: true, categorie: true },
      }),
    ]);
    const partEcoulee = (maintenant.getTime() - debut) / (Date.UTC(annee + 1, 0, 1) - debut);
    for (const l of lignes) {
      const montants = depenses.filter((d) => (d.categorie || "Non catégorisé") === l.categorie).map((d) => Number(d.montant));
      const prevu = depassementProbable(montants, Number(l.montantPrevu), partEcoulee);
      if (prevu !== null) {
        resultats.push({ id: `budget-${l.id}`, type: "budgetAnnee", href: "/budget", categorie: l.categorie, prevu, budget: Number(l.montantPrevu) });
      }
    }
  }

  return resultats;
}
