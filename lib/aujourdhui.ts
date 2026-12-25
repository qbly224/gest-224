import "server-only";
import { prisma } from "@/lib/prisma";
import { peutAcceder } from "@/lib/permissions-shared";
import { nomAffichageClientSnapshot, type ClientSnapshot } from "@/lib/documents/snapshot";
import type { RoleUtilisateur, TypeCompte } from "@prisma/client";
import { jourDe } from "@/lib/jour";
import { CHEMIN, coffreDe } from "@/lib/coffre/commun";

export { jourDe };

export type ElementAujourdhui = {
  id: string;
  // Clé sous app.aujourdhui.types.
  type: string;
  titre: string;
  href: string;
  // null : à traiter, sans date précise.
  jour: string | null;
  nombre?: number;
};

const HORIZON_JOURS = 7;
// Même seuil que la cloche de notifications pour les véhicules.
const HORIZON_VEHICULE_JOURS = 30;

function dansJours(maintenant: Date, jours: number): Date {
  return new Date(maintenant.getTime() + jours * 24 * 60 * 60 * 1000);
}

function prochainAnniversaire(date: Date, aujourdhui: string): string {
  const moisJour = jourDe(date).slice(5);
  const annee = Number(aujourdhui.slice(0, 4));
  const cetteAnnee = `${annee}-${moisJour}`;
  return cetteAnnee >= aujourdhui ? cetteAnnee : `${annee + 1}-${moisJour}`;
}

export async function obtenirElements(
  espace: { tenantId: string; typeCompte: TypeCompte; role: RoleUtilisateur },
  maintenant = new Date()
): Promise<ElementAujourdhui[]> {
  const { tenantId, typeCompte, role } = espace;
  const aujourdhui = jourDe(maintenant);
  const limite = jourDe(dansJours(maintenant, HORIZON_JOURS));
  // Marge d'un jour : le tri exact se fait ensuite sur le jour calendaire.
  const borne = dansJours(maintenant, HORIZON_JOURS + 1);
  const depuis = dansJours(maintenant, -1);

  const elements: ElementAujourdhui[] = [];
  const ajouter = (e: Omit<ElementAujourdhui, "jour">, date: Date) => {
    const jour = jourDe(date);
    if (jour <= limite) elements.push({ ...e, jour });
  };
  // Un événement passé n'est pas "en retard" : il a simplement eu lieu.
  const ajouterAVenir = (e: Omit<ElementAujourdhui, "jour">, date: Date) => {
    if (jourDe(date) >= aujourdhui) ajouter(e, date);
  };

  // Documents expirés ou expirant bientôt, dans les trois univers.
  if (typeCompte === "particulier" || peutAcceder(role, "documents")) {
    const filtre = {
      where: { tenantId, dateExpiration: { not: null, lte: borne } },
      select: { id: true, titre: true, dateExpiration: true },
    };
    const documents =
      typeCompte === "particulier"
        ? await prisma.documentPersonnel.findMany(filtre)
        : await prisma.documentAssociatif.findMany(filtre);
    const chemin = CHEMIN[coffreDe(typeCompte)];
    for (const d of documents) {
      ajouter({ id: d.id, type: "document", titre: d.titre, href: `${chemin}/${d.id}` }, d.dateExpiration!);
    }
  }

  if (typeCompte === "entreprise") {
    const [factures, chantiers] = await Promise.all([
      prisma.document.findMany({
        where: {
          tenantId,
          type: { in: ["facture", "facture_acompte"] },
          statut: { in: ["envoye", "payee_partiellement", "en_retard"] },
          dateEcheance: { lte: borne },
        },
        select: { id: true, type: true, numero: true, dateEcheance: true, clientSnapshot: true },
        orderBy: { dateEcheance: "asc" },
        take: 50,
      }),
      prisma.chantier.findMany({
        where: { tenantId, statut: { notIn: ["fait", "annule"] }, dateEcheance: { lte: borne } },
        select: { id: true, titre: true, dateEcheance: true },
        orderBy: { dateEcheance: "asc" },
        take: 50,
      }),
    ]);
    for (const f of factures) {
      const client = nomAffichageClientSnapshot(f.clientSnapshot as unknown as ClientSnapshot);
      const base = f.type === "facture" ? "/factures" : "/factures-acompte";
      ajouter(
        { id: f.id, type: "facture", titre: `${f.numero} - ${client}`, href: `${base}/${f.id}` },
        f.dateEcheance!
      );
    }
    for (const c of chantiers) {
      ajouter({ id: c.id, type: "chantier", titre: c.titre, href: `/chantiers/${c.id}` }, c.dateEcheance!);
    }
  } else if (typeCompte === "association") {
    if (peutAcceder(role, "reunions")) {
      const reunions = await prisma.reunion.findMany({
        where: { tenantId, date: { gte: depuis, lte: borne } },
        select: { id: true, titre: true, date: true },
        orderBy: { date: "asc" },
      });
      for (const r of reunions) {
        ajouterAVenir({ id: r.id, type: "reunion", titre: r.titre, href: `/reunions/${r.id}` }, r.date);
      }
    }
    if (peutAcceder(role, "cotisations")) {
      const nombre = await prisma.cotisation.count({ where: { tenantId, datePaiement: null } });
      if (nombre > 0) {
        elements.push({
          id: "cotisations",
          type: "cotisations",
          titre: "",
          nombre,
          href: "/cotisations?statut=impayees",
          jour: null,
        });
      }
    }
  } else {
    const [taches, evenements, rendezVous, vehicules, contacts] = await Promise.all([
      prisma.tache.findMany({
        where: { tenantId, statut: { not: "terminee" }, echeance: { lte: borne } },
        select: { id: true, titre: true, echeance: true },
        orderBy: { echeance: "asc" },
        take: 50,
      }),
      prisma.evenementPersonnel.findMany({
        where: { tenantId, debut: { gte: depuis, lte: borne } },
        select: { id: true, titre: true, debut: true },
        orderBy: { debut: "asc" },
      }),
      prisma.rendezVousSante.findMany({
        where: { tenantId, date: { gte: depuis, lte: borne } },
        select: { id: true, motif: true, date: true },
        orderBy: { date: "asc" },
      }),
      prisma.vehiculePersonnel.findMany({
        where: { tenantId },
        select: { id: true, marque: true, modele: true, dateAssurance: true, dateControleTechnique: true },
      }),
      prisma.contactPersonnel.findMany({
        where: { tenantId, dateAnniversaire: { not: null } },
        select: { id: true, prenom: true, nom: true, dateAnniversaire: true },
      }),
    ]);
    for (const t of taches) {
      ajouter({ id: t.id, type: "tache", titre: t.titre, href: `/taches/${t.id}` }, t.echeance!);
    }
    for (const e of evenements) {
      ajouterAVenir({ id: e.id, type: "evenement", titre: e.titre, href: `/calendrier/${e.id}` }, e.debut);
    }
    for (const r of rendezVous) {
      ajouterAVenir({ id: r.id, type: "rendezVous", titre: r.motif, href: `/sante/${r.id}` }, r.date);
    }
    const limiteVehicule = jourDe(dansJours(maintenant, HORIZON_VEHICULE_JOURS));
    for (const v of vehicules) {
      for (const [type, date] of [
        ["assurance", v.dateAssurance],
        ["controleTechnique", v.dateControleTechnique],
      ] as const) {
        if (date && jourDe(date) <= limiteVehicule) {
          elements.push({
            id: `${v.id}-${type}`,
            type,
            titre: `${v.marque} ${v.modele}`,
            href: `/vehicules/${v.id}`,
            jour: jourDe(date),
          });
        }
      }
    }
    for (const c of contacts) {
      const jour = prochainAnniversaire(c.dateAnniversaire!, aujourdhui);
      if (jour <= limite) {
        elements.push({
          id: c.id,
          type: "anniversaire",
          titre: `${c.prenom} ${c.nom ?? ""}`.trim(),
          href: `/contacts/${c.id}`,
          jour,
        });
      }
    }
  }

  return elements;
}
