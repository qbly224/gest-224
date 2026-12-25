import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { enregistrerAudit } from "@/lib/audit";
import { dechiffrerOptionnel } from "@/lib/crypto-sensible";
import { CHAMPS_EXCLUS, planExport } from "@/lib/export-complet";

type Ligne = Record<string, unknown>;

function dechiffrerOuSignaler(valeur: unknown): string | null {
  try {
    return dechiffrerOptionnel(valeur as string | null);
  } catch {
    return "(illisible)";
  }
}

export async function GET() {
  const session = await requireSession();
  if (session.role !== "owner") {
    return new Response("Réservé au propriétaire de l'espace.", { status: 403 });
  }

  const donnees: Record<string, Ligne[]> = {};
  for (const { modele, where } of planExport(session.tenantId)) {
    const delegue = (prisma as unknown as Record<string, { findMany(a: object): Promise<Ligne[]> }>)[
      modele[0].toLowerCase() + modele.slice(1)
    ];
    const lignes = await delegue.findMany({ where });
    for (const ligne of lignes) {
      for (const champ of CHAMPS_EXCLUS[modele] ?? []) delete ligne[champ];
      if (modele === "SuiviCycle") {
        for (const champ of ["symptomes", "humeur", "notes"]) {
          ligne[champ] = dechiffrerOuSignaler(ligne[champ]);
        }
      }
    }
    donnees[modele] = lignes;
  }

  await enregistrerAudit({ tenantId: session.tenantId, userId: session.userId, action: "export.complet" });

  // Les fichiers (justificatifs, documents, photos) sont des octets : en base64.
  const json = JSON.stringify(
    { exporteLe: new Date().toISOString(), donnees },
    function (this: Ligne, cle: string, valeur: unknown) {
      const brut = this[cle];
      return brut instanceof Uint8Array ? Buffer.from(brut).toString("base64") : valeur;
    },
    2
  );

  return new Response(json, {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="unigest-export-${new Date().toISOString().slice(0, 10)}.json"`,
      "Cache-Control": "no-store",
    },
  });
}
