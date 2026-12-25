import "server-only";
import { createHmac } from "crypto";
import { lookup, type LookupAddress, type LookupOptions } from "dns";
import { request } from "https";
import { BlockList, isIP } from "net";

// L'adresse d'un webhook est choisie par l'utilisateur : sans contrôle, elle
// permettrait de faire appeler par nos serveurs des machines internes.

const DELAI_MS = 10_000;

const ipv4Interdites = new BlockList();
for (const [reseau, taille] of [
  ["0.0.0.0", 8],
  ["10.0.0.0", 8],
  ["100.64.0.0", 10],
  ["127.0.0.0", 8],
  ["169.254.0.0", 16],
  ["172.16.0.0", 12],
  ["192.0.0.0", 24],
  ["192.0.2.0", 24],
  ["192.88.99.0", 24],
  ["192.168.0.0", 16],
  ["198.18.0.0", 15],
  ["198.51.100.0", 24],
  ["203.0.113.0", 24],
  ["224.0.0.0", 3],
] as const) {
  ipv4Interdites.addSubnet(reseau, taille, "ipv4");
}
// En IPv6, seul 2000::/3 est public ; on en retire les plages qui enveloppent
// une adresse IPv4 (Teredo, 6to4) et celle de documentation.
const ipv6Publiques = new BlockList();
ipv6Publiques.addSubnet("2000::", 3, "ipv6");
const ipv6Interdites = new BlockList();
ipv6Interdites.addSubnet("2001::", 23, "ipv6");
ipv6Interdites.addSubnet("2001:db8::", 32, "ipv6");
ipv6Interdites.addSubnet("2002::", 16, "ipv6");

export function adressePublique(ip: string): boolean {
  const version = isIP(ip);
  if (version === 4) return !ipv4Interdites.check(ip, "ipv4");
  if (version === 6) return ipv6Publiques.check(ip, "ipv6") && !ipv6Interdites.check(ip, "ipv6");
  return false;
}

/** Adresse acceptable à l'enregistrement. L'IP, elle, est vérifiée à chaque envoi. */
export function urlWebhookValide(valeur: string): boolean {
  if (valeur.length > 500 || !URL.canParse(valeur)) return false;
  const url = new URL(valeur);
  const hote = url.hostname.replace(/^\[|\]$/g, "");
  return (
    url.protocol === "https:" &&
    url.port === "" &&
    !url.username &&
    !url.password &&
    (isIP(hote) ? adressePublique(hote) : hote.includes("."))
  );
}

export const signer = (secret: string, horodatage: number, corps: string) =>
  createHmac("sha256", secret).update(`${horodatage}.${corps}`).digest("hex");

export type ResultatEnvoi = { code: number; erreur?: undefined } | { code: null; erreur: string };
export type Envoyeur = (url: string, corps: string, enTetes: Record<string, string>) => Promise<ResultatEnvoi>;

const ADRESSE_INTERDITE = "Adresse interne ou réservée : envoi refusé.";
const MESSAGES: Record<string, string> = {
  ENOTFOUND: "Nom de domaine introuvable.",
  EAI_AGAIN: "Nom de domaine introuvable.",
  ECONNREFUSED: "Connexion refusée par le serveur.",
  ECONNRESET: "Connexion coupée par le serveur.",
  ABORT_ERR: `Pas de réponse en ${DELAI_MS / 1000} secondes.`,
};

/**
 * Envoie une requête sans suivre les redirections. La connexion se fait sur
 * l'adresse IP qui vient d'être vérifiée : le nom de domaine n'est pas résolu
 * une seconde fois, il ne peut donc pas changer de cible entre les deux.
 */
export function creerEnvoyeur({
  autorisee = adressePublique,
  ca,
}: { autorisee?: (ip: string) => boolean; ca?: string } = {}): Envoyeur {
  const resoudre = (
    hote: string,
    options: LookupOptions,
    suite: (erreur: Error | null, adresse: string | LookupAddress[], famille?: number) => void
  ) =>
    lookup(hote, { ...options, all: true }, (erreur, adresses) => {
      if (erreur) return suite(erreur, []);
      if (adresses.length === 0 || !adresses.every((a) => autorisee(a.address))) {
        return suite(new Error(ADRESSE_INTERDITE), []);
      }
      if (options.all) suite(null, adresses);
      else suite(null, adresses[0].address, adresses[0].family);
    });

  return (adresse, corps, enTetes) =>
    new Promise((resolve) => {
      const echec = (erreur: Error & { code?: string }) =>
        resolve({
          code: null,
          erreur:
            erreur.message === ADRESSE_INTERDITE
              ? ADRESSE_INTERDITE
              : (MESSAGES[erreur.code ?? ""] ?? "Connexion sécurisée impossible."),
        });
      const url = new URL(adresse);
      const hote = url.hostname.replace(/^\[|\]$/g, "");
      // Une IP écrite en toutes lettres ne passe pas par la résolution de nom.
      if (url.protocol !== "https:" || (isIP(hote) && !autorisee(hote))) return echec(new Error(ADRESSE_INTERDITE));

      const requete = request(
        url,
        {
          method: "POST",
          agent: false,
          lookup: resoudre,
          ca,
          signal: AbortSignal.timeout(DELAI_MS),
          headers: { ...enTetes, "Content-Length": String(Buffer.byteLength(corps)) },
        },
        (reponse) => {
          resolve({ code: reponse.statusCode ?? 0 });
          reponse.on("error", () => {});
          reponse.destroy();
        }
      );
      requete.on("error", echec);
      requete.end(corps);
    });
}
