import "server-only";
import type { TypeCompte } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { enqueuerEmails } from "@/lib/jobs/email";
import { jourDe, jourSaisi } from "@/lib/jour";
import { jourCible, trouverDeclencheur } from "@/lib/automatisations/declencheurs";
import { nomAffichageClientSnapshot, type ClientSnapshot } from "@/lib/documents/snapshot";
import { paiementBloque } from "@/lib/paiement-guard";
import { formatEuros } from "@/lib/format";
import { SITE_URL } from "@/lib/site-url";

type Email = { destinataire: string; sujet: string; corps: string };

type Correspondance = {
  titre: string;
  // Emails aux personnes concernées, si la règle le demande.
  concernes?: Email[];
};

type Contexte = { tenantId: string; raisonSociale: string; jour: string };

async function trouverCorrespondances(
  declencheur: string,
  { tenantId, raisonSociale, jour }: Contexte
): Promise<Correspondance[]> {
  // Fenêtre large en base, puis tri exact sur le jour calendaire français.
  const midi = new Date(`${jour}T12:00:00Z`).getTime();
  const fenetre = { gte: new Date(midi - 36 * 3600_000), lte: new Date(midi + 36 * 3600_000) };
  const ceJour = (date: Date | null) => date !== null && jourDe(date) === jour;
  const signature = `\n\nCordialement,\n${raisonSociale}`;

  switch (declencheur) {
    case "echeance_tache": {
      const taches = await prisma.tache.findMany({
        where: { tenantId, statut: { not: "terminee" }, echeance: fenetre },
      });
      return taches.filter((t) => ceJour(t.echeance)).map((t) => ({ titre: t.titre }));
    }
    case "echeance_objectif": {
      const objectifs = await prisma.objectifPersonnel.findMany({
        where: { tenantId, statut: "en_cours", echeance: fenetre },
      });
      return objectifs.filter((o) => ceJour(o.echeance)).map((o) => ({ titre: o.titre }));
    }
    case "assurance_vehicule":
    case "controle_technique_vehicule": {
      const champ = declencheur === "assurance_vehicule" ? "dateAssurance" : "dateControleTechnique";
      const vehicules = await prisma.vehiculePersonnel.findMany({ where: { tenantId, [champ]: fenetre } });
      return vehicules.filter((v) => ceJour(v[champ])).map((v) => ({ titre: `${v.marque} ${v.modele}` }));
    }
    case "depart_voyage": {
      const voyages = await prisma.voyagePersonnel.findMany({
        where: { tenantId, statut: { in: ["projet", "reserve"] }, dateDebut: fenetre },
      });
      return voyages.filter((v) => ceJour(v.dateDebut)).map((v) => ({ titre: v.destination }));
    }
    case "document_expire": {
      // Un espace n'a des documents que dans l'une des deux tables.
      const filtre = { where: { tenantId, dateExpiration: fenetre }, select: { titre: true, dateExpiration: true } };
      const documents = [
        ...(await prisma.documentPersonnel.findMany(filtre)),
        ...(await prisma.documentAssociatif.findMany(filtre)),
      ];
      return documents.filter((d) => ceJour(d.dateExpiration)).map((d) => ({ titre: d.titre }));
    }
    case "facture_impayee": {
      const factures = await prisma.document.findMany({
        where: {
          tenantId,
          type: { in: ["facture", "facture_acompte"] },
          statut: { in: ["envoye", "payee_partiellement", "en_retard"] },
          dateEcheance: fenetre,
        },
      });
      return factures.filter((f) => ceJour(f.dateEcheance)).map((f) => ({
        titre: `${f.numero} - ${nomAffichageClientSnapshot(f.clientSnapshot as unknown as ClientSnapshot)} - ${formatEuros(Number(f.montantTtc), "fr")}`,
      }));
    }
    case "devis_sans_reponse": {
      const devis = await prisma.document.findMany({
        where: {
          tenantId,
          type: "devis",
          statut: "envoye",
          OR: [{ envoyeAt: fenetre }, { envoyeAt: null, dateEmission: fenetre }],
        },
      });
      return devis.filter((d) => ceJour(d.envoyeAt ?? d.dateEmission)).map((d) => ({
        titre: `${d.numero} - ${nomAffichageClientSnapshot(d.clientSnapshot as unknown as ClientSnapshot)}`,
      }));
    }
    case "echeance_chantier": {
      const chantiers = await prisma.chantier.findMany({
        where: { tenantId, statut: { notIn: ["fait", "annule"] }, dateEcheance: fenetre },
      });
      return chantiers.filter((c) => ceJour(c.dateEcheance)).map((c) => ({ titre: c.titre }));
    }
    case "reunion_a_venir": {
      const reunions = await prisma.reunion.findMany({
        where: { tenantId, date: fenetre },
        include: { participants: { include: { membre: true } } },
      });
      const concernees = reunions.filter((r) => jourSaisi(r.date) === jour);
      if (concernees.length === 0) return [];
      const actifs = await prisma.membre.findMany({ where: { tenantId, statut: "actif" } });
      return concernees.map((r) => {
        const quand = r.date.toLocaleString("fr-FR", { timeZone: "UTC", dateStyle: "full", timeStyle: "short" });
        // Les participants inscrits s'il y en a, sinon tous les membres actifs.
        const invites = r.participants.length > 0 ? r.participants.map((p) => p.membre) : actifs;
        return {
          titre: `${r.titre} (${quand})`,
          concernes: invites.flatMap((m) =>
            m.email && m.statut === "actif"
              ? [{
                  destinataire: m.email,
                  sujet: `${raisonSociale} - rappel : ${r.titre}`,
                  corps: `Bonjour ${m.prenom},\n\nPour rappel, la réunion « ${r.titre} » a lieu ${quand}${r.lieu ? `, ${r.lieu}` : ""}.${signature}`,
                }]
              : []
          ),
        };
      });
    }
    case "cotisation_impayee": {
      const cotisations = await prisma.cotisation.findMany({
        where: { tenantId, datePaiement: null, createdAt: fenetre },
        include: { membre: true },
      });
      return cotisations.filter((c) => ceJour(c.createdAt)).map((c) => {
        const montant = formatEuros(Number(c.montant), "fr");
        const m = c.membre;
        return {
          titre: `${m.prenom} ${m.nom} - ${c.periode} - ${montant}`,
          concernes:
            m.email && m.statut !== "radie"
              ? [{
                  destinataire: m.email,
                  sujet: `${raisonSociale} - votre cotisation ${c.periode}`,
                  corps: `Bonjour ${m.prenom},\n\nNous n'avons pas encore enregistré le règlement de votre cotisation ${c.periode} (${montant}). Si vous l'avez déjà réglée, merci de ne pas tenir compte de ce message.${signature}`,
                }]
              : [],
        };
      });
    }
    default:
      return [];
  }
}

/**
 * Exécutée chaque jour (cf. app/api/cron/automatisations/route.ts) : pour
 * chaque règle active, cherche les éléments dont le délai tombe aujourd'hui
 * et prévient le propriétaire, plus les personnes concernées si la règle le
 * demande. Une règle n'agit qu'une fois par jour.
 */
export async function executerAutomatisations(maintenant = new Date()): Promise<{
  examinees: number;
  declenchees: number;
}> {
  const aujourdhui = jourDe(maintenant);
  const regles = await prisma.automatisationPersonnelle.findMany({
    where: { actif: true, tenant: { actif: true } },
    include: { tenant: { select: { typeCompte: true, raisonSociale: true, plan: true, paiementValide: true } } },
  });

  let declenchees = 0;

  for (const regle of regles) {
    if (regle.derniereExecution && jourDe(regle.derniereExecution) === aujourdhui) continue;
    if (paiementBloque(regle.tenant)) continue;
    const typeCompte: TypeCompte = regle.tenant.typeCompte;
    const declencheur = trouverDeclencheur(typeCompte, regle.declencheur);
    if (!declencheur) continue;

    const correspondances = await trouverCorrespondances(regle.declencheur, {
      tenantId: regle.tenantId,
      raisonSociale: regle.tenant.raisonSociale,
      jour: jourCible(aujourdhui, regle.joursAvant, declencheur.sens),
    });
    if (correspondances.length === 0) continue;

    const proprietaire = await prisma.user.findFirst({
      where: { tenantId: regle.tenantId, role: "owner" },
      select: { email: true },
    });
    if (!proprietaire) continue;

    const concernes =
      regle.prevenirConcernes && declencheur.peutPrevenir
        ? correspondances.flatMap((c) => c.concernes ?? [])
        : [];
    const liste = correspondances.map((c) => `- ${c.titre}`).join("\n");
    const delai = `${regle.joursAvant} jour(s) ${declencheur.sens === "avant" ? "avant" : "après"}`;

    await enqueuerEmails(regle.tenantId, [
      {
        destinataire: proprietaire.email,
        sujet: `Rappel UniGest : ${regle.nom}`,
        corps:
          `Votre automatisation « ${regle.nom} » (${delai}) concerne aujourd'hui :\n\n${liste}` +
          (regle.prevenirConcernes && declencheur.peutPrevenir
            ? `\n\nMessages envoyés aux personnes concernées : ${concernes.length}.`
            : "") +
          `\n\n${SITE_URL}/aujourdhui`,
      },
      ...concernes,
    ]);

    await prisma.automatisationPersonnelle.update({
      where: { id: regle.id },
      data: { derniereExecution: maintenant },
    });
    declenchees += 1;
  }

  return { examinees: regles.length, declenchees };
}
