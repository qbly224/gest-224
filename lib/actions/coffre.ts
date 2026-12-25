"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { paiementBloque, MESSAGE_PAIEMENT_BLOQUE } from "@/lib/paiement-guard";
import { enregistrerAudit } from "@/lib/audit";
import { withToast } from "@/lib/toast";
import { SITE_URL } from "@/lib/site-url";
import { exigerCoffre, depot, cle, clesLien } from "@/lib/coffre/acces";
import { CATEGORIES, CHEMIN, VERSIONS_CONSERVEES } from "@/lib/coffre/commun";
import { lireFichier } from "@/lib/coffre/fichiers";
import { extraireTexte } from "@/lib/coffre/texte";
import { empreinte, nouveauJeton } from "@/lib/coffre/partage";
import { documentSchema, dureePartageSchema, dateFacultative } from "@/lib/validation/coffre";
import type { ActionState } from "@/lib/actions/types";

export type EtatPartage = ActionState & { lien?: string };

type Acces = Awaited<ReturnType<typeof exigerCoffre>>;

function tracer(acces: Acces, action: string, documentId: string, details: Record<string, unknown>) {
  // Le coffre personnel n'a pas de journal : personne d'autre n'y accède.
  if (acces.coffre === "personnel") return Promise.resolve();
  return enregistrerAudit({
    tenantId: acces.tenantId,
    userId: acces.userId,
    action,
    entite: "document_associatif",
    entiteId: documentId,
    details,
  });
}

// Uniquement l'identifiant et le titre : jamais le contenu du fichier.
function trouver(acces: Acces, documentId: string) {
  return depot(acces.coffre).findFirst({
    where: { id: documentId, tenantId: acces.tenantId },
    select: { id: true, titre: true },
  });
}

function lireChamps(acces: Acces, formData: FormData) {
  const parsed = documentSchema.safeParse({
    titre: formData.get("titre"),
    categorie: formData.get("categorie"),
    dateExpiration: formData.get("dateExpiration") ?? "",
  });
  if (!parsed.success) return { erreur: { fieldErrors: parsed.error.flatten().fieldErrors } };
  if (!CATEGORIES[acces.tenant.typeCompte].includes(parsed.data.categorie)) {
    return { erreur: { fieldErrors: { categorie: ["Catégorie inconnue."] } } };
  }
  return { data: { ...parsed.data, categorie: parsed.data.categorie as "autre" } };
}

export async function ajouterDocument(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const acces = await exigerCoffre();
  if (paiementBloque(acces.tenant)) return { error: MESSAGE_PAIEMENT_BLOQUE };
  const { data, erreur } = lireChamps(acces, formData);
  if (!data) return erreur;
  const fichier = await lireFichier(formData.get("fichier"));
  if ("erreur" in fichier) return { error: fichier.erreur };

  const document = await depot(acces.coffre).create({
    data: {
      tenantId: acces.tenantId,
      ...data,
      ...fichier,
      texte: await extraireTexte(fichier.contenu, fichier.typeMime),
    },
    select: { id: true },
  });
  await tracer(acces, "document_associatif.ajoute", document.id, { titre: data.titre, categorie: data.categorie });

  revalidatePath(CHEMIN[acces.coffre]);
  redirect(withToast(CHEMIN[acces.coffre], "Document ajouté."));
}

export async function modifierDocument(documentId: string, _prev: ActionState, formData: FormData): Promise<ActionState> {
  const acces = await exigerCoffre();
  const { data, erreur } = lireChamps(acces, formData);
  if (!data) return erreur;
  if (!(await trouver(acces, documentId))) return { error: "Document introuvable." };

  await depot(acces.coffre).update({ where: { id: documentId }, data, select: { id: true } });

  const chemin = `${CHEMIN[acces.coffre]}/${documentId}`;
  revalidatePath(chemin);
  redirect(withToast(chemin, "Document enregistré."));
}

export async function nouvelleVersion(documentId: string, _prev: ActionState, formData: FormData): Promise<ActionState> {
  const acces = await exigerCoffre();
  if (paiementBloque(acces.tenant)) return { error: MESSAGE_PAIEMENT_BLOQUE };
  const expiration = dateFacultative.safeParse(formData.get("dateExpiration") ?? "");
  if (!expiration.success) return { fieldErrors: { dateExpiration: ["Date invalide."] } };
  const fichier = await lireFichier(formData.get("fichier"));
  if ("erreur" in fichier) return { error: fichier.erreur };
  const texte = await extraireTexte(fichier.contenu, fichier.typeMime);

  const actuel = await depot(acces.coffre).findFirst({ where: { id: documentId, tenantId: acces.tenantId } });
  if (!actuel) return { error: "Document introuvable." };

  // La mise à jour n'a lieu que si la version n'a pas changé entre-temps
  // (deux envois simultanés ne doivent pas en perdre un).
  const reussi = await prisma.$transaction(async (tx) => {
    const table = (acces.coffre === "personnel" ? tx.documentPersonnel : tx.documentAssociatif) as unknown as typeof tx.documentAssociatif;
    const { count } = await table.updateMany({
      where: { id: documentId, version: actuel.version },
      data: { ...fichier, texte, version: actuel.version + 1, deposeAt: new Date(), dateExpiration: expiration.data },
    });
    if (count === 0) return false;
    await tx.versionDocument.create({
      data: {
        tenantId: acces.tenantId,
        ...cle(acces.coffre, documentId),
        numero: actuel.version,
        nomFichier: actuel.nomFichier,
        typeMime: actuel.typeMime,
        tailleOctets: actuel.tailleOctets,
        contenu: actuel.contenu,
        deposeAt: actuel.deposeAt,
      },
    });
    await tx.versionDocument.deleteMany({
      where: { ...cle(acces.coffre, documentId), numero: { lte: actuel.version - VERSIONS_CONSERVEES } },
    });
    return true;
  });
  if (!reussi) return { error: "Ce document vient d'être modifié. Rechargez la page." };
  await tracer(acces, "document_associatif.version", documentId, { titre: actuel.titre, version: actuel.version + 1 });

  const chemin = `${CHEMIN[acces.coffre]}/${documentId}`;
  revalidatePath(chemin);
  redirect(withToast(chemin, "Nouvelle version enregistrée."));
}

export async function supprimerDocument(documentId: string): Promise<void> {
  const acces = await exigerCoffre();
  const existant = await trouver(acces, documentId);
  if (!existant) return;

  await depot(acces.coffre).delete({ where: { id: documentId }, select: { id: true } });
  await tracer(acces, "document_associatif.supprime", documentId, { titre: existant.titre });

  revalidatePath(CHEMIN[acces.coffre]);
  redirect(withToast(CHEMIN[acces.coffre], "Document supprimé."));
}

export async function lierDocument(documentId: string, formData: FormData): Promise<void> {
  const acces = await exigerCoffre();
  const autreId = String(formData.get("autreId") ?? "");
  const chemin = `${CHEMIN[acces.coffre]}/${documentId}`;
  if (!autreId || autreId === documentId) redirect(chemin);
  if (!(await trouver(acces, documentId)) || !(await trouver(acces, autreId))) redirect(chemin);

  const existe = await prisma.lienDocument.findFirst({
    where: {
      tenantId: acces.tenantId,
      OR: [clesLien(acces.coffre, documentId, autreId), clesLien(acces.coffre, autreId, documentId)],
    },
  });
  if (!existe) {
    await prisma.lienDocument.create({
      data: { tenantId: acces.tenantId, ...clesLien(acces.coffre, documentId, autreId) },
    });
  }
  revalidatePath(chemin);
  redirect(chemin);
}

export async function delierDocument(documentId: string, lienId: string): Promise<void> {
  const acces = await exigerCoffre();
  await prisma.lienDocument.deleteMany({ where: { id: lienId, tenantId: acces.tenantId } });
  const chemin = `${CHEMIN[acces.coffre]}/${documentId}`;
  revalidatePath(chemin);
  redirect(chemin);
}

export async function creerPartage(documentId: string, _prev: EtatPartage, formData: FormData): Promise<EtatPartage> {
  const acces = await exigerCoffre();
  if (paiementBloque(acces.tenant)) return { error: MESSAGE_PAIEMENT_BLOQUE };
  const duree = dureePartageSchema.safeParse(formData.get("duree"));
  if (!duree.success) return { error: "Durée invalide." };
  const document = await trouver(acces, documentId);
  if (!document) return { error: "Document introuvable." };

  const jeton = nouveauJeton();
  await prisma.partageDocument.create({
    data: {
      tenantId: acces.tenantId,
      ...cle(acces.coffre, documentId),
      jetonHash: empreinte(jeton),
      expireAt: new Date(Date.now() + duree.data * 86_400_000),
    },
  });
  await tracer(acces, "document_associatif.partage", documentId, { titre: document.titre, jours: duree.data });

  revalidatePath(`${CHEMIN[acces.coffre]}/${documentId}`);
  return { lien: `${SITE_URL}/partage/${jeton}` };
}

export async function revoquerPartage(documentId: string, partageId: string): Promise<void> {
  const acces = await exigerCoffre();
  const { count } = await prisma.partageDocument.updateMany({
    where: { id: partageId, tenantId: acces.tenantId, revoqueAt: null },
    data: { revoqueAt: new Date() },
  });
  if (count > 0) await tracer(acces, "document_associatif.partage_revoque", documentId, {});

  const chemin = `${CHEMIN[acces.coffre]}/${documentId}`;
  revalidatePath(chemin);
  redirect(withToast(chemin, "Lien désactivé."));
}
