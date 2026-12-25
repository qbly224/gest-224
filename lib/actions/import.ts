"use server";

import { revalidatePath } from "next/cache";
import { getTranslations } from "next-intl/server";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { enregistrerAudit } from "@/lib/audit";
import { peutImporter } from "@/lib/import-acces";
import { analyserImport, cleDoublon, TYPES_IMPORT, type TypeImport } from "@/lib/import-csv";
import { decoderCsv, lireCsv } from "@/lib/csv";
import { limitesEffectives } from "@/lib/plans";
import { paiementBloque, MESSAGE_PAIEMENT_BLOQUE } from "@/lib/paiement-guard";

const TAILLE_MAX = 500_000;
const LIGNES_MAX = 2000;

export type EtatImport = {
  erreur?: string;
  // Aperçu après "Vérifier" : le texte lu est renvoyé à la confirmation.
  apercu?: {
    contenu: string;
    pretes: number;
    doublons: number;
    horsLimite: number;
    erreurs: { numero: number; message: string }[];
  };
  importees?: number;
};

export async function importerCsv(type: TypeImport, _etat: EtatImport, formData: FormData): Promise<EtatImport> {
  const session = await requireSession();
  const t = await getTranslations("app.import");
  const tenant = await prisma.tenant.findUniqueOrThrow({
    where: { id: session.tenantId },
    select: { typeCompte: true, regimeTva: true, plan: true, paiementValide: true },
  });
  if (!TYPES_IMPORT.includes(type) || !peutImporter(type, tenant.typeCompte, session.role)) {
    return { erreur: t("erreurs.acces") };
  }
  if (paiementBloque(tenant)) {
    return { erreur: MESSAGE_PAIEMENT_BLOQUE };
  }

  const confirme = typeof formData.get("contenu") === "string";
  let contenu: string;
  if (confirme) {
    contenu = String(formData.get("contenu"));
  } else {
    const fichier = formData.get("fichier");
    if (!(fichier instanceof File) || fichier.size === 0) return { erreur: t("erreurs.fichier") };
    if (fichier.size > TAILLE_MAX) return { erreur: t("erreurs.taille") };
    contenu = decoderCsv(new Uint8Array(await fichier.arrayBuffer()));
  }
  if (contenu.length > TAILLE_MAX) return { erreur: t("erreurs.taille") };

  const lignes = analyserImport(type, lireCsv(contenu), {
    regimeTva: tenant.regimeTva,
    aujourdhui: new Date().toISOString().slice(0, 10),
  });
  if (!lignes) return { erreur: t("erreurs.colonnes") };
  if (lignes.length === 0) return { erreur: t("erreurs.vide") };
  if (lignes.length > LIGNES_MAX) return { erreur: t("erreurs.lignes", { max: LIGNES_MAX }) };

  const where = { tenantId: session.tenantId };
  const existants: Record<string, unknown>[] =
    type === "clients"
      ? await prisma.client.findMany({ where })
      : type === "articles"
        ? await prisma.article.findMany({ where })
        : type === "membres"
          ? await prisma.membre.findMany({ where })
          : await prisma.contactPersonnel.findMany({ where });

  const cles = new Set(existants.map((f) => cleDoublon(type, f)));
  const nouvelles: Record<string, unknown>[] = [];
  let doublons = 0;
  for (const ligne of lignes) {
    if (!ligne.donnees) continue;
    const cle = cleDoublon(type, ligne.donnees);
    if (cles.has(cle)) {
      doublons++;
      continue;
    }
    cles.add(cle);
    // Les champs vides ("") sont enregistrés comme absents.
    nouvelles.push(Object.fromEntries(Object.entries(ligne.donnees).filter(([, v]) => v !== "")));
  }

  const plan = limitesEffectives(tenant);
  const limite = type === "clients" ? plan.limiteClients : type === "membres" ? plan.limiteMembres : null;
  const retenues = limite === null ? nouvelles : nouvelles.slice(0, Math.max(0, limite - existants.length));

  if (!confirme) {
    return {
      apercu: {
        contenu,
        pretes: retenues.length,
        doublons,
        horsLimite: nouvelles.length - retenues.length,
        erreurs: lignes.flatMap((l) => (l.erreur ? [{ numero: l.numero, message: l.erreur }] : [])).slice(0, 20),
      },
    };
  }

  const donnees = retenues.map(({ relanceFrequence: _r, dateAdhesion, dateAnniversaire, ...fiche }) => ({
    ...fiche,
    ...(dateAdhesion ? { dateAdhesion: new Date(dateAdhesion as string) } : {}),
    ...(dateAnniversaire ? { dateAnniversaire: new Date(dateAnniversaire as string) } : {}),
    tenantId: session.tenantId,
  })) as never[];

  if (type === "clients") await prisma.client.createMany({ data: donnees });
  else if (type === "articles") await prisma.article.createMany({ data: donnees });
  else if (type === "membres") await prisma.membre.createMany({ data: donnees });
  else await prisma.contactPersonnel.createMany({ data: donnees });

  await enregistrerAudit({
    tenantId: session.tenantId,
    userId: session.userId,
    action: "import.csv",
    details: { type, lignes: retenues.length },
  });
  revalidatePath("/", "layout");
  return { importees: retenues.length };
}
