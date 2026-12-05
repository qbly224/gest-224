"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/auth";
import { documentPersonnelSchema } from "@/lib/validation/document-personnel";
import { withToast } from "@/lib/toast";
import {
  TYPES_PIECE_JOINTE_AUTORISES,
  TAILLE_PIECE_JOINTE_MAX_OCTETS,
} from "@/lib/depense-pieces-jointes";
import type { ActionState } from "@/lib/actions/types";

export async function ajouterDocumentPersonnel(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const session = await requireSession();

  const parsed = documentPersonnelSchema.safeParse({
    categorie: formData.get("categorie"),
    titre: formData.get("titre"),
  });
  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors };
  }
  const data = parsed.data;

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
  await prisma.documentPersonnel.create({
    data: {
      tenantId: session.tenantId,
      categorie: data.categorie,
      titre: data.titre,
      nomFichier: fichier.name,
      typeMime: fichier.type,
      tailleOctets: fichier.size,
      contenu,
    },
  });

  revalidatePath("/mes-documents");
  redirect(withToast("/mes-documents", "Document ajouté."));
}

export async function supprimerDocumentPersonnel(documentId: string): Promise<void> {
  const session = await requireSession();

  const existing = await prisma.documentPersonnel.findFirst({
    where: { id: documentId, tenantId: session.tenantId },
  });
  if (!existing) return;

  await prisma.documentPersonnel.delete({ where: { id: documentId } });

  revalidatePath("/mes-documents");
  redirect(withToast("/mes-documents", "Document supprimé."));
}
