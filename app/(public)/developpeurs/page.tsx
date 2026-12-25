import type { Metadata } from "next";
import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
import {
  CHAMPS_LIGNE,
  FILTRE_COMMUN,
  PAR_PAGE,
  PAR_PAGE_MAX,
  REQUETES_PAR_MINUTE,
  RESSOURCES,
  exemple,
  type Champ,
  type Texte,
} from "@/lib/api/catalogue";
import { VERIFICATION_SIGNATURE } from "@/lib/api/exemples";
import { SITE_URL } from "@/lib/site-url";
import { EVENEMENTS } from "@/lib/webhooks/evenements";
import { DELAIS_MINUTES } from "@/lib/webhooks/regles";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("public.developpeurs");
  return { title: t("titre"), description: t("intro"), alternates: { canonical: `${SITE_URL}/developpeurs` } };
}

const ERREURS = ["400", "401", "403", "404", "405", "413", "422", "429", "500"] as const;
const code = "rounded-sm bg-encre/5 px-1 font-mono text-[0.85em] text-encre";

function Bloc({ children }: { children: string }) {
  return (
    <pre
      tabIndex={0}
      className="mt-3 overflow-x-auto rounded-sm border border-encre/15 bg-surface p-4 font-mono text-xs leading-relaxed text-encre"
    >
      {children}
    </pre>
  );
}

export default async function DeveloppeursPage() {
  const t = await getTranslations("public.developpeurs");
  const langue = (await getLocale()) === "en" ? 1 : 0;
  const l = (texte: Texte) => texte[langue];
  const base = `${SITE_URL}/api/v1`;
  const clients = RESSOURCES[0];
  const titre2 = "scroll-mt-24 pt-6 font-titre text-xl text-encre";
  const riche = { c: (chunks: React.ReactNode) => <code className={code}>{chunks}</code> };

  const champs = (liste: Champ[]) => (
    <ul className="mt-2 divide-y divide-encre/10 border-y border-encre/10">
      {liste.map((c) => (
        <li key={c.nom} className="py-2">
          <p>
            <code className={code}>{c.nom}</code>{" "}
            <span className="text-xs text-encre/70">
              {t(`types.${c.type}`)}
              {" · "}
              {c.creation === "requis" ? t("requis") : c.creation ? t("facultatif") : t("lectureSeule")}
            </span>
          </p>
          <p className="mt-0.5">{l(c.doc)}</p>
          {c.valeurs && (
            <p className="mt-0.5 break-words font-mono text-xs text-encre/70">{c.valeurs.join(" · ")}</p>
          )}
        </li>
      ))}
    </ul>
  );

  return (
    <main className="mx-auto max-w-3xl px-6 py-16">
      <h1 className="font-titre text-3xl text-encre">{t("titre")}</h1>
      <div className="mt-6 space-y-4 font-sans text-sm leading-relaxed text-encre/80">
        <p>{t("intro")}</p>
        <nav aria-label={t("sommaire")}>
          <ul className="flex flex-wrap gap-x-5 gap-y-2">
            {(["demarrer", "pages", "erreurs", "ressources", "webhooks"] as const).map((s) => (
              <li key={s}>
                <a href={`#${s}`} className="text-encre underline">
                  {t(`${s}Titre`)}
                </a>
              </li>
            ))}
            <li>
              <a href={`/api/v1/openapi.json${langue ? "?langue=en" : ""}`} className="text-encre underline">
                {t("openapi")}
              </a>
            </li>
          </ul>
        </nav>

        <h2 id="demarrer" className={titre2}>
          {t("demarrerTitre")}
        </h2>
        <ol className="list-decimal space-y-1 pl-5">
          <li>
            {t.rich("demarrer1", {
              a: (chunks) => (
                <Link href="/integrations" className="text-encre underline">
                  {chunks}
                </Link>
              ),
            })}
          </li>
          <li>{t("demarrer2")}</li>
          <li>{t.rich("demarrer3", riche)}</li>
        </ol>
        <Bloc>{`curl ${base} \\\n  -H "Authorization: Bearer unigest_..."`}</Bloc>
        <p>{t("demarrerCreer")}</p>
        <Bloc>
          {`curl ${base}/clients \\\n  -H "Authorization: Bearer unigest_..." \\\n  -H "Content-Type: application/json" \\\n  -d '${JSON.stringify(exemple(clients, true), null, 2)}'`}
        </Bloc>
        <p>{t("secret")}</p>
        <p>{t("formats")}</p>

        <h2 id="pages" className={titre2}>
          {t("pagesTitre")}
        </h2>
        <p>{t.rich("pagesTexte", { ...riche, defaut: PAR_PAGE, max: PAR_PAGE_MAX })}</p>
        <p>
          <code className={code}>{FILTRE_COMMUN.nom}</code> {l(FILTRE_COMMUN.doc)}
        </p>
        <Bloc>{`curl "${base}/clients?limite=20&creeDepuis=2026-01-01" \\\n  -H "Authorization: Bearer unigest_..."`}</Bloc>

        <h2 id="erreurs" className={titre2}>
          {t("erreursTitre")}
        </h2>
        <p>{t("erreursTexte", { limite: REQUETES_PAR_MINUTE })}</p>
        <Bloc>
          {JSON.stringify(
            {
              erreur: {
                code: "donnees_invalides",
                message: "Certains champs sont invalides.",
                champs: { ville: ["La ville est requise."] },
              },
            },
            null,
            2
          )}
        </Bloc>
        <ul className="space-y-1">
          {ERREURS.map((e) => (
            <li key={e}>
              <code className={code}>{e}</code> {t(`codes.${e}`)}
            </li>
          ))}
        </ul>

        <h2 id="ressources" className={titre2}>
          {t("ressourcesTitre")}
        </h2>
        <p>{t("ressourcesTexte")}</p>
        {RESSOURCES.map((r) => (
          <details key={r.nom} id={r.nom} className="scroll-mt-24 rounded-sm border border-encre/15 bg-surface p-4">
            <summary className="cursor-pointer">
              <span className="font-titre text-base text-encre">{l(r.titre)}</span>{" "}
              <span className="font-mono text-xs text-encre/70">/{r.nom}</span>
            </summary>
            <div className="mt-3 space-y-3">
              <p>{l(r.doc)}</p>
              <p className="text-xs text-encre/70">
                {t("disponible", { univers: r.univers.map((u) => t(`univers.${u}`)).join(", ") })}
              </p>
              <ul className="space-y-1 font-mono text-xs text-encre">
                <li>GET /{r.nom}</li>
                <li>GET /{r.nom}/{"{id}"}</li>
                {r.creation && <li>POST /{r.nom}</li>}
              </ul>
              {r.filtres.length > 0 && (
                <div>
                  <h3 className="font-medium text-encre">{t("filtres")}</h3>
                  <ul className="mt-1 space-y-1">
                    {r.filtres.map((f) => (
                      <li key={f.nom}>
                        <code className={code}>{f.nom}</code> {l(f.doc)}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              <div>
                <h3 className="font-medium text-encre">{t("champs")}</h3>
                {champs(r.champs)}
              </div>
              {r.nom === "documents" && (
                <div>
                  <h3 className="font-medium text-encre">{t("champsLigne")}</h3>
                  {champs(CHAMPS_LIGNE)}
                </div>
              )}
              <div>
                <h3 className="font-medium text-encre">{t("exempleReponse")}</h3>
                <Bloc>{JSON.stringify(exemple(r), null, 2)}</Bloc>
              </div>
              {r.creation && (
                <div>
                  <h3 className="font-medium text-encre">{t("exempleCreation")}</h3>
                  <Bloc>{JSON.stringify(exemple(r, true), null, 2)}</Bloc>
                </div>
              )}
            </div>
          </details>
        ))}

        <h2 id="webhooks" className={titre2}>
          {t("webhooksTitre")}
        </h2>
        <p>{t("webhooksTexte")}</p>
        <ul className="divide-y divide-encre/10 border-y border-encre/10">
          {EVENEMENTS.map((e) => (
            <li key={e.nom} className="py-2">
              <code className={code}>{e.nom}</code> {l(e.doc)}{" "}
              <span className="text-xs text-encre/70">({e.univers.map((u) => t(`univers.${u}`)).join(", ")})</span>
            </li>
          ))}
        </ul>
        <p>{t.rich("webhooksCorps", riche)}</p>
        <Bloc>
          {JSON.stringify(
            {
              id: "0d8a5c52-7f43-4c0c-a7a3-0a5e3f0b6a11",
              evenement: "client.cree",
              creeLe: "2026-03-02T09:15:00.000Z",
              donnees: exemple(clients),
            },
            null,
            2
          )}
        </Bloc>
        <p>{t("webhooksEssais", { essais: DELAIS_MINUTES.length })}</p>
        <p>{t.rich("webhooksOrdre", riche)}</p>
        <p>{t("webhooksLimites")}</p>
        <h3 className="pt-2 font-titre text-base text-encre">{t("signatureTitre")}</h3>
        <p>{t.rich("signatureTexte", riche)}</p>
        <Bloc>{VERIFICATION_SIGNATURE}</Bloc>
      </div>
    </main>
  );
}
