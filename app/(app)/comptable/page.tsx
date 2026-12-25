import Link from "next/link";
import { redirect } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import { requireSession } from "@/lib/auth";
import { exigerAcces } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";
import { lireComptabilite, lirePeriode } from "@/lib/comptabilite/journal";
import { limitesEffectives } from "@/lib/plans";
import { formatDate, formatEuros } from "@/lib/format";
import { jourDe } from "@/lib/jour";
import { inputClass, labelClass } from "@/lib/ui";
import type { Locale } from "@/i18n/config";

const bouton = "rounded-sm border border-encre/30 px-4 py-2 font-sans text-sm text-encre hover:bg-encre/5";

function Tableau({
  titre,
  vide,
  colonnes,
  lignes,
}: {
  titre: string;
  vide: string;
  // true : colonne de montants, alignée à droite.
  colonnes: [string, boolean?][];
  lignes: { id: string; cellules: React.ReactNode[] }[];
}) {
  return (
    <section>
      <h2 className="font-titre text-lg text-encre">
        {titre} <span className="font-mono text-sm text-encre/70">({lignes.length})</span>
      </h2>
      {lignes.length === 0 ? (
        <p className="mt-2 font-sans text-sm text-encre/75">{vide}</p>
      ) : (
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse font-sans text-sm">
            <thead>
              <tr className="border-b border-encre/20 text-left text-encre/75">
                {colonnes.map(([nom, montant]) => (
                  <th key={nom} className={`py-2 pr-3 font-medium ${montant ? "text-right" : ""}`}>
                    {nom}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {lignes.map((l) => (
                <tr key={l.id} className="border-b border-encre/10 align-top">
                  {l.cellules.map((cellule, i) => (
                    <td
                      key={i}
                      className={`py-2 pr-3 ${colonnes[i][1] ? "whitespace-nowrap text-right font-mono text-encre" : "text-encre/80"}`}
                    >
                      {cellule}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

export default async function ComptablePage({
  searchParams,
}: {
  searchParams: Promise<{ debut?: string; fin?: string }>;
}) {
  const session = await requireSession({ comptable: true });
  // Le propriétaire peut voir exactement ce que voit son comptable.
  if (session.role !== "comptable") exigerAcces(session.role, "rapport");

  const tenant = await prisma.tenant.findUniqueOrThrow({
    where: { id: session.tenantId },
    select: { id: true, typeCompte: true, plan: true, raisonSociale: true },
  });
  if (tenant.typeCompte === "particulier") redirect("/tableau-de-bord");

  const { debut, fin } = await searchParams;
  const periode = lirePeriode(debut, fin);
  const [t, tTypes, tStatuts, locale, donnees] = await Promise.all([
    getTranslations("app.comptable"),
    getTranslations("app.typesDocument"),
    getTranslations("app.statuts"),
    getLocale() as Promise<Locale>,
    lireComptabilite(tenant, periode),
  ]);
  const entreprise = tenant.typeCompte === "entreprise";
  const euros = (n: number) => formatEuros(n, locale);
  const date = (d: Date) => (
    <span className="whitespace-nowrap font-mono text-xs">{formatDate(d, locale, { timeZone: "Europe/Paris" })}</span>
  );
  const requete = `debut=${periode.debut}&fin=${periode.fin}`;
  const annee = Number(jourDe(new Date()).slice(0, 4));
  const pdf = (id: string, numero: string) => (
    <a href={`/api/documents/${id}/pdf`} target="_blank" className="font-mono text-encre underline">
      {numero}
    </a>
  );

  return (
    <div className="space-y-10">
      <div>
        <h1 className="font-titre text-2xl text-encre">{t("titre")}</h1>
        <p className="mt-1 font-sans text-sm text-encre/70">{t("description", { nom: tenant.raisonSociale })}</p>

        <form method="get" className="mt-5 flex flex-wrap items-end gap-3">
          <div>
            <label className={labelClass} htmlFor="debut">{t("du")}</label>
            <input id="debut" name="debut" type="date" required defaultValue={periode.debut} className={inputClass} />
          </div>
          <div>
            <label className={labelClass} htmlFor="fin">{t("au")}</label>
            <input id="fin" name="fin" type="date" required defaultValue={periode.fin} className={inputClass} />
          </div>
          <button type="submit" className={bouton}>{t("afficher")}</button>
          {[annee, annee - 1].map((a) => (
            <Link
              key={a}
              href={`/comptable?debut=${a}-01-01&fin=${a}-12-31`}
              className="py-2 font-sans text-sm text-encre underline"
            >
              {a}
            </Link>
          ))}
        </form>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {(
          [
            ["encaisse", donnees.totalEncaisse],
            ["depense", donnees.totalDepense],
            ["solde", donnees.solde],
          ] as const
        ).map(([cle, montant]) => (
          <div key={cle} className="rounded-sm border border-encre/15 bg-surface p-5 shadow-sm">
            <p className={`font-mono text-2xl ${montant < 0 ? "text-red-700" : "text-encre"}`}>{euros(montant)}</p>
            <p className="mt-1 font-sans text-sm text-encre/70">{t(cle)}</p>
          </div>
        ))}
      </div>

      <section>
        <h2 className="font-titre text-lg text-encre">{t("exports")}</h2>
        <div className="mt-3 flex flex-wrap gap-3">
          <a href={`/api/comptable/export?type=journal&${requete}`} download className={bouton}>{t("exportJournal")}</a>
          {entreprise && (
            <a href={`/api/comptable/export?type=ventes&${requete}`} download className={bouton}>{t("exportVentes")}</a>
          )}
          {entreprise && limitesEffectives(tenant).rapportComplet && (
            <a href={`/api/export/fec?dateDebut=${periode.debut}&dateFin=${periode.fin}`} download className={bouton}>
              {t("exportFec")}
            </a>
          )}
        </div>
        <p className="mt-2 max-w-2xl font-sans text-xs text-encre/70">{t("methode")}</p>
      </section>

      {entreprise && (
        <Tableau
          titre={t("ventes")}
          vide={t("vide")}
          colonnes={[[t("date")], [t("piece")], [t("tiers")], [t("statut")], [t("ht"), true], [t("tva"), true], [t("ttc"), true]]}
          lignes={donnees.ventes.map((v) => ({
            id: v.id,
            cellules: [
              date(v.dateEmission),
              <>
                {pdf(v.id, v.numero)} <span className="text-xs text-encre/70">{tTypes(v.type)}</span>
              </>,
              v.client,
              tStatuts(v.statut),
              euros(v.ht),
              euros(v.tva),
              euros(v.ttc),
            ],
          }))}
        />
      )}

      <Tableau
        titre={t("encaissements")}
        vide={t("vide")}
        colonnes={[[t("date")], [t("nature")], [t("tiers")], [t("piece")], [t("montant"), true]]}
        lignes={donnees.encaissements.map((e) => ({
          id: e.id,
          cellules: [
            date(e.date),
            t(`natures.${e.nature}`),
            e.tiers,
            e.documentId ? pdf(e.documentId, e.piece) : e.piece,
            euros(e.montant),
          ],
        }))}
      />

      <Tableau
        titre={t("depenses")}
        vide={t("vide")}
        colonnes={[[t("date")], [t("libelle")], [t("categorie")], [t("justificatifs")], [t("montant"), true]]}
        lignes={donnees.depenses.map((d) => ({
          id: d.id,
          cellules: [
            date(d.date),
            d.libelle,
            d.categorie,
            d.piecesJointes.length === 0 ? (
              <span className="text-xs text-encre/70">{t("sansJustificatif")}</span>
            ) : (
              <span className="flex flex-col gap-1">
                {d.piecesJointes.map((p) => (
                  <a key={p.id} href={`/api/depenses/pieces-jointes/${p.id}`} target="_blank" className="break-all text-encre underline">
                    {p.nomFichier}
                  </a>
                ))}
              </span>
            ),
            euros(d.montant),
          ],
        }))}
      />
    </div>
  );
}
