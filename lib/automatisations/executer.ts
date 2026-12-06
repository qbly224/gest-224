import "server-only";
import { prisma } from "@/lib/prisma";
import { enqueuerEmails } from "@/lib/jobs/email";

function debutJour(date: Date): Date {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

function finJour(date: Date): Date {
  const d = new Date(date);
  d.setHours(23, 59, 59, 999);
  return d;
}

function ajouterJours(date: Date, jours: number): Date {
  const d = new Date(date);
  d.setDate(d.getDate() + jours);
  return d;
}

function memeJour(a: Date, b: Date): boolean {
  return debutJour(a).getTime() === debutJour(b).getTime();
}

type Correspondance = { titre: string };

async function trouverCorrespondances(
  tenantId: string,
  declencheur: string,
  debut: Date,
  fin: Date
): Promise<Correspondance[]> {
  switch (declencheur) {
    case "echeance_tache": {
      const taches = await prisma.tache.findMany({
        where: { tenantId, statut: { not: "terminee" }, echeance: { gte: debut, lte: fin } },
        select: { titre: true },
      });
      return taches;
    }
    case "echeance_objectif": {
      const objectifs = await prisma.objectifPersonnel.findMany({
        where: { tenantId, statut: "en_cours", echeance: { gte: debut, lte: fin } },
        select: { titre: true },
      });
      return objectifs;
    }
    case "assurance_vehicule": {
      const vehicules = await prisma.vehiculePersonnel.findMany({
        where: { tenantId, dateAssurance: { gte: debut, lte: fin } },
        select: { marque: true, modele: true },
      });
      return vehicules.map((v) => ({ titre: `${v.marque} ${v.modele}` }));
    }
    case "controle_technique_vehicule": {
      const vehicules = await prisma.vehiculePersonnel.findMany({
        where: { tenantId, dateControleTechnique: { gte: debut, lte: fin } },
        select: { marque: true, modele: true },
      });
      return vehicules.map((v) => ({ titre: `${v.marque} ${v.modele}` }));
    }
    case "depart_voyage": {
      const voyages = await prisma.voyagePersonnel.findMany({
        where: {
          tenantId,
          statut: { in: ["projet", "reserve"] },
          dateDebut: { gte: debut, lte: fin },
        },
        select: { destination: true },
      });
      return voyages.map((v) => ({ titre: v.destination }));
    }
    default:
      return [];
  }
}

/**
 * Exécutée quotidiennement (cf. app/api/cron/automatisations/route.ts) :
 * pour chaque règle active, regarde si des éléments arrivent à échéance
 * dans "joursAvant" jours et envoie un email de rappel groupé le cas
 * échéant - jamais plus d'un envoi par règle et par jour (derniereExecution).
 */
export async function executerAutomatisations(): Promise<{
  examinees: number;
  declenchees: number;
}> {
  const maintenant = new Date();
  const regles = await prisma.automatisationPersonnelle.findMany({
    where: { actif: true },
  });

  let declenchees = 0;

  for (const regle of regles) {
    if (regle.derniereExecution && memeJour(regle.derniereExecution, maintenant)) {
      continue;
    }

    const cible = ajouterJours(maintenant, regle.joursAvant);
    const correspondances = await trouverCorrespondances(
      regle.tenantId,
      regle.declencheur,
      debutJour(cible),
      finJour(cible)
    );

    if (correspondances.length === 0) continue;

    const proprietaire = await prisma.user.findFirst({
      where: { tenantId: regle.tenantId, role: "owner" },
      select: { email: true },
    });
    if (!proprietaire) continue;

    const liste = correspondances.map((c) => `- ${c.titre}`).join("\n");
    await enqueuerEmails(regle.tenantId, [
      {
        destinataire: proprietaire.email,
        sujet: `Rappel UniGest : ${regle.nom}`,
        corps:
          `Votre automatisation "${regle.nom}" a trouvé ${correspondances.length} élément(s) ` +
          `arrivant à échéance dans ${regle.joursAvant} jour(s) :\n\n${liste}`,
      },
    ]);

    await prisma.automatisationPersonnelle.update({
      where: { id: regle.id },
      data: { derniereExecution: maintenant },
    });
    declenchees += 1;
  }

  return { examinees: regles.length, declenchees };
}
