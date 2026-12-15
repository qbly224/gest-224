"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/auth";
import { depenseSchema } from "@/lib/validation/depense";
import { compterDepensesMoisCourant } from "@/lib/comptabilite/agregats";
import { limitesEffectives } from "@/lib/plans";
import { paiementBloque, MESSAGE_PAIEMENT_BLOQUE } from "@/lib/paiement-guard";
import { withToast } from "@/lib/toast";
import type { ActionState } from "@/lib/actions/types";
import { enregistrerAudit } from "@/lib/audit";
import { peutAcceder, MESSAGE_ACCES_REFUSE } from "@/lib/permissions";
import {
  TYPES_PIECE_JOINTE_AUTORISES,
  TAILLE_PIECE_JOINTE_MAX_OCTETS,
} from "@/lib/depense-pieces-jointes";

function parseDepenseForm(formData: FormData) {
  return depenseSchema.safeParse({
    date: formData.get("date"),
    libelle: formData.get("libelle"),
    montant: formData.get("montant"),
    categorie: formData.get("categorie") || undefined,
  });
}

export async function createDepense(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const session = await requireSession();
  if (!peutAcceder(session.role, "depenses")) {
    return { error: MESSAGE_ACCES_REFUSE };
  }
  const parsed = parseDepenseForm(formData);
  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors };
  }
  const data = parsed.data;

  const tenant = await prisma.tenant.findUniqueOrThrow({
    where: { id: session.tenantId },
    select: { plan: true, paiementValide: true, typeCompte: true },
  });
  if (paiementBloque(tenant)) {
    return { error: MESSAGE_PAIEMENT_BLOQUE };
  }
  const plan = limitesEffectives(tenant);
  const limiteDepenses = plan.limiteDepensesParMois;
  if (limiteDepenses !== null) {
    const nbCeMois = await compterDepensesMoisCourant(session.tenantId);
    if (nbCeMois >= limiteDepenses) {
      return {
        error:
          limiteDepenses === 0
            ? `La comptabilité simplifiée n'est pas disponible sur le plan ${plan.label}. Passez à un plan supérieur depuis la page Abonnement pour y accéder.`
            : `Limite de ${limiteDepenses} dépenses par mois atteinte pour le plan ${plan.label}. Passez à un plan supérieur depuis la page Abonnement pour continuer.`,
      };
    }
  }

  const depense = await prisma.depense.create({
    data: {
      tenantId: session.tenantId,
      date: new Date(data.date),
      libelle: data.libelle,
      montant: data.montant,
      categorie: data.categorie || null,
    },
  });
  await enregistrerAudit({
    tenantId: session.tenantId,
    userId: session.userId,
    action: "depense.creee",
    entite: "depense",
    entiteId: depense.id,
    details: { libelle: depense.libelle, montant: Number(depense.montant) },
  });

  revalidatePath("/depenses");
  revalidatePath("/tableau-de-bord");
  redirect(withToast(`/depenses/${depense.id}/modifier`, "Dépense enregistrée."));
}

export async function updateDepense(
  depenseId: string,
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const session = await requireSession();
  if (!peutAcceder(session.role, "depenses")) {
    return { error: MESSAGE_ACCES_REFUSE };
  }
  const parsed = parseDepenseForm(formData);
  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors };
  }
  const data = parsed.data;

  const existing = await prisma.depense.findFirst({
    where: { id: depenseId, tenantId: session.tenantId },
  });
  if (!existing) {
    return { error: "Dépense introuvable." };
  }

  await prisma.depense.update({
    where: { id: depenseId },
    data: {
      date: new Date(data.date),
      libelle: data.libelle,
      montant: data.montant,
      categorie: data.categorie || null,
    },
  });
  await enregistrerAudit({
    tenantId: session.tenantId,
    userId: session.userId,
    action: "depense.modifiee",
    entite: "depense",
    entiteId: depenseId,
    details: { avant: { libelle: existing.libelle, montant: Number(existing.montant) }, apres: { libelle: data.libelle, montant: data.montant } },
  });

  revalidatePath("/depenses");
  revalidatePath("/tableau-de-bord");
  redirect(withToast("/depenses", "Dépense modifiée."));
}

export async function supprimerDepense(depenseId: string): Promise<void> {
  const session = await requireSession();
  if (!peutAcceder(session.role, "depenses")) return;
  const existing = await prisma.depense.findFirst({
    where: { id: depenseId, tenantId: session.tenantId },
  });
  if (!existing) return;

  await prisma.depense.delete({ where: { id: depenseId } });
  await enregistrerAudit({
    tenantId: session.tenantId,
    userId: session.userId,
    action: "depense.supprimee",
    entite: "depense",
    entiteId: depenseId,
    details: { libelle: existing.libelle, montant: Number(existing.montant) },
  });

  revalidatePath("/depenses");
  revalidatePath("/tableau-de-bord");
  redirect(withToast("/depenses", "Dépense supprimée."));
}

/**
 * Pièce jointe (facture, reçu...) ajoutée à une dépense comme preuve et
 * pour le suivi - cf. lib/depense-pieces-jointes.ts pour les types/taille
 * autorisés. Redirige vers cette même page de modification (toast de
 * passage) plutôt que de rester en place sans retour visuel : l'utilisateur
 * peut toujours enchaîner plusieurs pièces jointes, juste avec une
 * confirmation à chaque fois.
 */
export async function ajouterPieceJointeDepense(
  depenseId: string,
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const session = await requireSession();
  if (!peutAcceder(session.role, "depenses")) {
    return { error: MESSAGE_ACCES_REFUSE };
  }
  const depense = await prisma.depense.findFirst({
    where: { id: depenseId, tenantId: session.tenantId },
  });
  if (!depense) {
    return { error: "Dépense introuvable." };
  }

  const fichier = formData.get("fichier");
  if (!(fichier instanceof File) || fichier.size === 0) {
    return { error: "Choisissez un fichier." };
  }
  if (!TYPES_PIECE_JOINTE_AUTORISES.has(fichier.type)) {
    return { error: "Format non supporté (PDF, PNG, JPEG ou WebP uniquement)." };
  }
  if (fichier.size > TAILLE_PIECE_JOINTE_MAX_OCTETS) {
    return { error: "Le fichier dépasse la taille maximale de 5 Mo." };
  }

  const contenu = Buffer.from(await fichier.arrayBuffer());
  const piece = await prisma.depensePieceJointe.create({
    data: {
      depenseId,
      nomFichier: fichier.name,
      typeMime: fichier.type,
      tailleOctets: fichier.size,
      contenu,
    },
  });
  await enregistrerAudit({
    tenantId: session.tenantId,
    userId: session.userId,
    action: "depense.piece_jointe_ajoutee",
    entite: "depense",
    entiteId: depenseId,
    details: { nomFichier: piece.nomFichier },
  });

  revalidatePath(`/depenses/${depenseId}/modifier`);
  redirect(withToast(`/depenses/${depenseId}/modifier`, "Pièce jointe ajoutée."));
}

export async function supprimerPieceJointeDepense(pieceId: string): Promise<void> {
  const session = await requireSession();
  if (!peutAcceder(session.role, "depenses")) return;
  const piece = await prisma.depensePieceJointe.findFirst({
    where: { id: pieceId, depense: { tenantId: session.tenantId } },
    include: { depense: { select: { id: true } } },
  });
  if (!piece) return;

  await prisma.depensePieceJointe.delete({ where: { id: pieceId } });
  await enregistrerAudit({
    tenantId: session.tenantId,
    userId: session.userId,
    action: "depense.piece_jointe_supprimee",
    entite: "depense",
    entiteId: piece.depenseId,
    details: { nomFichier: piece.nomFichier },
  });

  revalidatePath(`/depenses/${piece.depenseId}/modifier`);
}

/**
 * Marque une facture ou une facture d'acompte comme payée et génère
 * automatiquement la ligne de recette correspondante, dans la même
 * transaction. Le montant enregistré est le montant TTC du document au
 * moment du paiement (immuable, comme le reste du document déjà émis).
 */
export async function marquerDocumentPaye(documentId: string): Promise<void> {
  const session = await requireSession();

  const document = await prisma.document.findFirst({
    where: { id: documentId, tenantId: session.tenantId },
  });
  if (!document) return;
  if (document.type !== "facture" && document.type !== "facture_acompte") return;
  if (document.statut !== "envoye") return;

  const basePath = document.type === "facture" ? "/factures" : "/factures-acompte";

  await prisma.$transaction(async (tx) => {
    // updateMany conditionné sur le statut, plutôt qu'un update par id suivi
    // d'une vérification séparée : sans ça, deux clics concurrents peuvent
    // tous deux passer le contrôle de statut ci-dessus avant que l'un des
    // deux n'écrive, et le second créerait une seconde recette pour la même
    // facture (ou plantait sur la contrainte unique documentId).
    const { count } = await tx.document.updateMany({
      where: { id: documentId, statut: "envoye" },
      data: { statut: "payee", payeAt: new Date() },
    });
    if (count === 0) return;

    await tx.recette.create({
      data: {
        tenantId: session.tenantId,
        documentId,
        montant: document.montantTtc,
        datePaiement: new Date(),
      },
    });
  });

  await enregistrerAudit({
    tenantId: session.tenantId,
    userId: session.userId,
    action: "document.paye",
    entite: document.type,
    entiteId: documentId,
    details: { numero: document.numero, montantTtc: Number(document.montantTtc) },
  });

  revalidatePath(basePath);
  revalidatePath(`${basePath}/${documentId}`);
  revalidatePath("/tableau-de-bord");
  revalidatePath("/recettes");
  redirect(withToast(`${basePath}/${documentId}`, "Facture marquée payée."));
}
