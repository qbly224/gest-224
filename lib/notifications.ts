import { getTranslations } from "next-intl/server";
import { prisma } from "@/lib/prisma";
import type { SessionPayload } from "@/lib/session";
import type { TypeCompte } from "@prisma/client";
import { peutAcceder } from "@/lib/permissions-shared";
import { CHEMIN, coffreDe } from "@/lib/coffre/commun";

export type NotificationItem = {
  id: string;
  label: string;
  href: string;
  urgente: boolean;
};

const JOURS_ALERTE_VEHICULE = 30;
const JOURS_ALERTE_GARANTIE = 30;
const JOURS_FENETRE = 7;

function dansNJours(date: Date, maintenant: Date, jours: number): boolean {
  const diffMs = date.getTime() - maintenant.getTime();
  return diffMs >= 0 && diffMs <= jours * 24 * 60 * 60 * 1000;
}

function joursAvantAnniversaire(dateAnniversaire: Date, maintenant: Date): number {
  const prochain = new Date(
    maintenant.getFullYear(),
    dateAnniversaire.getMonth(),
    dateAnniversaire.getDate()
  );
  if (prochain < maintenant) prochain.setFullYear(maintenant.getFullYear() + 1);
  return Math.floor((prochain.getTime() - maintenant.getTime()) / (1000 * 60 * 60 * 24));
}

// Centralise, pour la cloche de l'en-tête, des signaux déjà calculés
// isolément ailleurs dans l'app (badges d'échéance véhicules, bannière de
// factures en retard du tableau de bord Entreprise...) - mêmes seuils et
// mêmes conditions Prisma, réutilisés tels quels plutôt que redéfinis.
export async function obtenirNotifications(
  session: SessionPayload,
  typeCompte: TypeCompte,
  estAdminPlateforme = false
): Promise<NotificationItem[]> {
  const t = await getTranslations("app.notifications");
  const maintenant = new Date();
  const notifications: NotificationItem[] = [];

  const [reponses, demandes] = await Promise.all([
    prisma.demandeAssistance.count({ where: { userId: session.userId, reponseNonLue: true } }),
    estAdminPlateforme ? prisma.demandeAssistance.count({ where: { statut: "ouverte" } }) : 0,
  ]);
  if (demandes > 0) {
    notifications.push({
      id: "assistance-a-traiter",
      label: t("assistanceATraiter", { count: demandes }),
      href: "/admin/assistance",
      urgente: true,
    });
  }
  if (reponses > 0) {
    notifications.push({
      id: "assistance-reponse",
      label: t("assistanceReponse", { count: reponses }),
      href: "/assistance",
      urgente: false,
    });
  }
  // Les autres signaux renvoient vers des écrans fermés au comptable.
  if (session.role === "comptable") return notifications;

  if (typeCompte === "particulier" || peutAcceder(session.role, "documents")) {
    const filtre = {
      where: {
        tenantId: session.tenantId,
        dateExpiration: { not: null, lte: new Date(maintenant.getTime() + 30 * 24 * 60 * 60 * 1000) },
      },
    };
    const count =
      typeCompte === "particulier"
        ? await prisma.documentPersonnel.count(filtre)
        : await prisma.documentAssociatif.count(filtre);
    if (count > 0) {
      notifications.push({
        id: "documents-expiration",
        label: t("documentsExpiration", { count }),
        href: CHEMIN[coffreDe(typeCompte)],
        urgente: false,
      });
    }
  }

  if (typeCompte === "entreprise") {
    const [facturesEnRetard, facturesAcompteEnRetard, chantiersEnRetard] = await Promise.all([
      prisma.document.count({
        where: { tenantId: session.tenantId, type: "facture", statut: "envoye", dateEcheance: { lt: maintenant } },
      }),
      prisma.document.count({
        where: {
          tenantId: session.tenantId,
          type: "facture_acompte",
          statut: "envoye",
          dateEcheance: { lt: maintenant },
        },
      }),
      prisma.chantier.count({
        where: {
          tenantId: session.tenantId,
          statut: { notIn: ["fait", "annule"] },
          dateEcheance: { lt: maintenant },
        },
      }),
    ]);
    if (facturesEnRetard > 0) {
      notifications.push({
        id: "factures-retard",
        label: t("facturesEnRetard", { count: facturesEnRetard }),
        href: "/factures?enRetard=1",
        urgente: true,
      });
    }
    if (facturesAcompteEnRetard > 0) {
      notifications.push({
        id: "factures-acompte-retard",
        label: t("facturesAcompteEnRetard", { count: facturesAcompteEnRetard }),
        href: "/factures-acompte?enRetard=1",
        urgente: true,
      });
    }
    if (chantiersEnRetard > 0) {
      notifications.push({
        id: "chantiers-retard",
        label: t("chantiersEnRetard", { count: chantiersEnRetard }),
        href: "/chantiers",
        urgente: false,
      });
    }
    return notifications;
  }

  if (typeCompte === "association") {
    const [cotisationsImpayees, reunionsAVenir] = await Promise.all([
      prisma.cotisation.count({ where: { tenantId: session.tenantId, datePaiement: null } }),
      prisma.reunion.findMany({
        where: { tenantId: session.tenantId, date: { gte: maintenant } },
        select: { date: true },
      }),
    ]);
    const reunionsProches = reunionsAVenir.filter((r) => dansNJours(r.date, maintenant, JOURS_FENETRE)).length;
    if (cotisationsImpayees > 0) {
      notifications.push({
        id: "cotisations-impayees",
        label: t("cotisationsImpayees", { count: cotisationsImpayees }),
        href: "/cotisations?statut=impayees",
        urgente: false,
      });
    }
    if (reunionsProches > 0) {
      notifications.push({
        id: "reunions-proches",
        label: t("reunionsProches", { count: reunionsProches }),
        href: "/reunions",
        urgente: false,
      });
    }
    return notifications;
  }

  // particulier
  const seuilGarantie = new Date(maintenant);
  seuilGarantie.setDate(seuilGarantie.getDate() + JOURS_ALERTE_GARANTIE);

  const [tachesEnRetard, vehicules, rendezVous, contacts, garantiesBientotExpirees, plantes] = await Promise.all([
    prisma.tache.count({
      where: { tenantId: session.tenantId, statut: { not: "terminee" }, echeance: { lt: maintenant } },
    }),
    prisma.vehiculePersonnel.findMany({
      where: { tenantId: session.tenantId },
      select: { dateAssurance: true, dateControleTechnique: true },
    }),
    prisma.rendezVousSante.findMany({
      where: { tenantId: session.tenantId, date: { gte: maintenant } },
      select: { date: true },
    }),
    prisma.contactPersonnel.findMany({
      where: { tenantId: session.tenantId, dateAnniversaire: { not: null } },
      select: { dateAnniversaire: true },
    }),
    prisma.objetPersonnel.count({
      where: { tenantId: session.tenantId, finGarantie: { lt: seuilGarantie } },
    }),
    prisma.plantePersonnelle.findMany({
      where: { tenantId: session.tenantId, frequenceArrosageJours: { not: null }, dernierArrosage: { not: null } },
      select: { frequenceArrosageJours: true, dernierArrosage: true },
    }),
  ]);

  if (tachesEnRetard > 0) {
    notifications.push({
      id: "taches-retard",
      label: t("tachesEnRetard", { count: tachesEnRetard }),
      href: "/taches",
      urgente: true,
    });
  }

  const vehiculesAlerte = vehicules.filter((v) =>
    [v.dateAssurance, v.dateControleTechnique].some(
      (d) => d && d.getTime() - maintenant.getTime() <= JOURS_ALERTE_VEHICULE * 24 * 60 * 60 * 1000
    )
  ).length;
  if (vehiculesAlerte > 0) {
    notifications.push({
      id: "vehicules-echeance",
      label: t("vehiculesEcheance", { count: vehiculesAlerte }),
      href: "/vehicules",
      urgente: false,
    });
  }

  const rdvProches = rendezVous.filter((r) => dansNJours(r.date, maintenant, JOURS_FENETRE)).length;
  if (rdvProches > 0) {
    notifications.push({
      id: "rdv-proches",
      label: t("rdvProches", { count: rdvProches }),
      href: "/sante",
      urgente: false,
    });
  }

  const anniversairesProches = contacts.filter(
    (c) => c.dateAnniversaire && joursAvantAnniversaire(c.dateAnniversaire, maintenant) <= JOURS_FENETRE
  ).length;
  if (anniversairesProches > 0) {
    notifications.push({
      id: "anniversaires-proches",
      label: t("anniversairesProches", { count: anniversairesProches }),
      href: "/contacts",
      urgente: false,
    });
  }

  if (garantiesBientotExpirees > 0) {
    notifications.push({
      id: "garanties-expirent",
      label: t("garantiesExpirent", { count: garantiesBientotExpirees }),
      href: "/achats",
      urgente: false,
    });
  }

  const plantesAArroser = plantes.filter((p) => {
    const joursDepuis = Math.floor(
      (maintenant.getTime() - p.dernierArrosage!.getTime()) / (1000 * 60 * 60 * 24)
    );
    return p.frequenceArrosageJours! - joursDepuis <= 1;
  }).length;
  if (plantesAArroser > 0) {
    notifications.push({
      id: "plantes-a-arroser",
      label: t("plantesAArroser", { count: plantesAArroser }),
      href: "/jardinage",
      urgente: false,
    });
  }

  return notifications;
}
