import { obtenirSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { genererCsv, reponseCsv } from "@/lib/csv";
import { enregistrerAudit } from "@/lib/audit";
import { lireComptabilite, lirePeriode } from "@/lib/comptabilite/journal";
import { jourDe } from "@/lib/jour";

const NATURES = { vente: "Vente", cotisation: "Cotisation", don: "Don", subvention: "Subvention" };
const TYPES: Record<string, string> = {
  facture: "Facture",
  facture_acompte: "Facture d'acompte",
  facture_avoir: "Avoir",
};

/** ?type=journal (entrées et sorties d'argent) ou ventes (pièces émises, avec TVA). */
export async function GET(request: Request) {
  const session = await obtenirSession({ comptable: true, domaine: "rapport" });
  if (!session) return new Response("Non authentifié.", { status: 401 });

  const params = new URL(request.url).searchParams;
  const type = params.get("type") === "ventes" ? "ventes" : "journal";
  const periode = lirePeriode(params.get("debut"), params.get("fin"));
  const tenant = await prisma.tenant.findUniqueOrThrow({
    where: { id: session.tenantId },
    select: { id: true, typeCompte: true },
  });
  if (tenant.typeCompte === "particulier") return new Response("Introuvable.", { status: 404 });

  const { ventes, encaissements, depenses } = await lireComptabilite(tenant, periode);
  // Virgule décimale : le format attendu par un tableur en français.
  const euros = (n: number) => n.toFixed(2).replace(".", ",");

  const csv =
    type === "ventes"
      ? genererCsv(
          ["Date", "Type", "Numéro", "Client", "Montant HT", "TVA", "Montant TTC", "Statut"],
          ventes.map((v) => [
            jourDe(v.dateEmission),
            TYPES[v.type],
            v.numero,
            v.client,
            euros(v.ht),
            euros(v.tva),
            euros(v.ttc),
            v.statut,
          ])
        )
      : genererCsv(
          ["Date", "Nature", "Tiers ou libellé", "Pièce ou catégorie", "Entrée", "Sortie"],
          [
            ...encaissements.map((e) => ({
              jour: jourDe(e.date),
              ligne: [NATURES[e.nature], e.tiers, e.piece, euros(e.montant), ""],
            })),
            ...depenses.map((d) => ({
              jour: jourDe(d.date),
              ligne: ["Dépense", d.libelle, d.categorie ?? "", "", euros(d.montant)],
            })),
          ]
            .sort((a, b) => a.jour.localeCompare(b.jour))
            .map(({ jour, ligne }) => [jour, ...ligne])
        );

  await enregistrerAudit({
    tenantId: session.tenantId,
    userId: session.userId,
    action: "comptabilite.exporte",
    details: { type, ...periode },
  });

  return reponseCsv(csv, `${type}-${periode.debut}-${periode.fin}.csv`);
}
