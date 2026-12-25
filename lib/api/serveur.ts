import "server-only";
import { NextResponse } from "next/server";
import type { CleApi, Tenant } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { verifierLimite } from "@/lib/rate-limit";
import { empreinte } from "@/lib/api/cles";
import { REQUETES_PAR_MINUTE, trouverRessource, type Ressource } from "@/lib/api/catalogue";

const EN_TETES = { "Cache-Control": "no-store" };

export function repondre(corps: unknown, status = 200, enTetes?: Record<string, string>) {
  return NextResponse.json(corps, { status, headers: { ...EN_TETES, ...enTetes } });
}

export function erreurApi(
  status: number,
  code: string,
  message: string,
  { champs, enTetes }: { champs?: Record<string, string[]>; enTetes?: Record<string, string> } = {}
) {
  return repondre({ erreur: { code, message, ...(champs ? { champs } : {}) } }, status, enTetes);
}

export type Contexte = { cle: CleApi; tenant: Tenant };

/** Identifie la clé, applique la limite de débit, et ne laisse sortir aucun détail d'une erreur interne. */
export async function traiter(request: Request, action: (contexte: Contexte) => Promise<Response>): Promise<Response> {
  try {
    const cleRecue = /^Bearer (\S+)$/i.exec(request.headers.get("authorization") ?? "")?.[1];
    const trouvee = cleRecue
      ? await prisma.cleApi.findUnique({ where: { cleHash: empreinte(cleRecue) }, include: { tenant: true } })
      : null;
    if (!trouvee) {
      return erreurApi(401, "cle_invalide", "Clé d'API absente, inconnue ou révoquée.", {
        enTetes: { "WWW-Authenticate": "Bearer" },
      });
    }
    const { tenant, ...cle } = trouvee;
    if (!tenant.actif || tenant.typeCompte === "particulier") {
      return erreurApi(403, "espace_indisponible", "Cet espace n'a pas accès à l'API.");
    }
    if (!(await verifierLimite(`api:${cle.id}`, REQUETES_PAR_MINUTE, 60_000))) {
      return erreurApi(429, "trop_de_requetes", `Limite de ${REQUETES_PAR_MINUTE} requêtes par minute atteinte.`, {
        enTetes: { "Retry-After": "60" },
      });
    }
    // À la minute près : inutile d'écrire à chaque requête.
    if (!cle.derniereUtilisation || Date.now() - cle.derniereUtilisation.getTime() > 60_000) {
      await prisma.cleApi.updateMany({ where: { id: cle.id }, data: { derniereUtilisation: new Date() } });
    }
    return await action({ cle, tenant });
  } catch (erreur) {
    console.error("[api] erreur interne :", erreur);
    return erreurApi(500, "erreur_interne", "Erreur interne. Réessayez plus tard.");
  }
}

/** La ressource demandée, ou la réponse d'erreur si elle n'existe pas pour ce type d'espace. */
export function ressourceOuErreur(nom: string, tenant: Tenant): Ressource | Response {
  const ressource = trouverRessource(nom);
  if (!ressource) return erreurApi(404, "introuvable", "Ressource inconnue.");
  if (!ressource.univers.includes(tenant.typeCompte)) {
    return erreurApi(403, "ressource_indisponible", "Cette ressource n'existe pas pour ce type d'espace.");
  }
  return ressource;
}
