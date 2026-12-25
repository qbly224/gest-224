import "server-only";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { obtenirCoffre, depot, cle } from "@/lib/coffre/acces";
import { entetesFichier } from "@/lib/coffre/fichiers";
import type { Coffre } from "@/lib/coffre/commun";

const introuvable = () => NextResponse.json({ error: "Document introuvable." }, { status: 404 });

/** Fichier d'un document (ou d'une ancienne version) pour un membre de l'espace. */
export async function servirDocument(coffre: Coffre, id: string, url: URL) {
  const acces = await obtenirCoffre();
  if (!acces) return NextResponse.json({ error: "Non authentifié." }, { status: 401 });
  if (acces.coffre !== coffre) return introuvable();

  const numero = Number(url.searchParams.get("version"));
  const fichier = numero
    ? await prisma.versionDocument.findFirst({ where: { tenantId: acces.tenantId, ...cle(coffre, id), numero } })
    : await depot(coffre).findFirst({ where: { id, tenantId: acces.tenantId } });
  if (!fichier) return introuvable();

  return new NextResponse(new Uint8Array(fichier.contenu), {
    headers: entetesFichier(fichier, url.searchParams.get("telecharger") === "1"),
  });
}
