"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { importerCsv, type EtatImport } from "@/lib/actions/import";
import type { TypeImport } from "@/lib/import-csv";

const PAGES: Record<TypeImport, string> = {
  clients: "/clients",
  articles: "/catalogue",
  membres: "/membres",
  contacts: "/contacts",
};

const bouton =
  "rounded-sm bg-encre px-4 py-2 font-sans text-sm text-ivoire hover:bg-encre-light disabled:opacity-50";

export function ImportForm({ type }: { type: TypeImport }) {
  const t = useTranslations("app.import");
  const [etat, action, enCours] = useActionState<EtatImport, FormData>(importerCsv.bind(null, type), {});
  const [nomFichier, setNomFichier] = useState("");
  const { apercu } = etat;

  return (
    <div className="mt-6 space-y-6">
      <form action={action} className="space-y-3">
        <label className="block font-sans text-sm text-encre">
          {t("fichier")}
          <input
            type="file"
            name="fichier"
            accept=".csv,text/csv"
            required
            onChange={(e) => setNomFichier(e.target.files?.[0]?.name ?? "")}
            className="mt-1 block w-full font-sans text-sm text-encre"
          />
        </label>
        <button type="submit" disabled={enCours} className={bouton}>
          {t("verifier")}
        </button>
      </form>

      {etat.erreur && <p className="rounded-sm bg-red-50 px-3 py-2 font-sans text-sm text-red-700">{etat.erreur}</p>}

      {apercu && (
        <div className="rounded-sm border border-encre/15 bg-surface p-5 font-sans text-sm text-encre">
          {nomFichier && <p className="text-encre/70">{nomFichier}</p>}
          <p className="mt-1 font-medium">{t("pretes", { count: apercu.pretes })}</p>
          {apercu.doublons > 0 && <p>{t("doublons", { count: apercu.doublons })}</p>}
          {apercu.horsLimite > 0 && <p className="text-red-700">{t("horsLimite", { count: apercu.horsLimite })}</p>}
          {apercu.erreurs.length > 0 && (
            <>
              <p className="mt-3 text-red-700">{t("refusees")}</p>
              <ul className="mt-1 space-y-0.5 text-encre/80">
                {apercu.erreurs.map((e) => (
                  <li key={e.numero}>{t("ligne", { numero: e.numero, message: e.message })}</li>
                ))}
              </ul>
            </>
          )}
          {apercu.pretes > 0 && (
            <form action={action} className="mt-4">
              <input type="hidden" name="contenu" value={apercu.contenu} />
              <button type="submit" disabled={enCours} className={bouton}>
                {t("confirmer", { count: apercu.pretes })}
              </button>
            </form>
          )}
        </div>
      )}

      {etat.importees !== undefined && (
        <p role="status" className="rounded-sm bg-accentEntreprise/10 px-3 py-2 font-sans text-sm text-encre">
          {t("termine", { count: etat.importees })}{" "}
          <Link href={PAGES[type]} className="underline">
            {t("voir")}
          </Link>
        </p>
      )}
    </div>
  );
}
