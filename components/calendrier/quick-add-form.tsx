"use client";

import { useState, useActionState } from "react";
import { useTranslations } from "next-intl";
import { creerTacheRapideCalendrier, creerEvenementRapideCalendrier } from "@/lib/actions/calendrier";
import { initialActionState } from "@/lib/actions/types";
import { FieldError } from "@/components/forms/field-error";
import { SubmitButton } from "@/components/forms/submit-button";
import { inputClass, labelClass, selectClass } from "@/lib/ui";

export function QuickAddForm({ jour }: { jour: string }) {
  const t = useTranslations("app.calendrier");
  const [type, setType] = useState<"tache" | "evenement">("evenement");

  const [etatTache, actionTache] = useActionState(
    creerTacheRapideCalendrier.bind(null, jour),
    initialActionState
  );
  const [etatEvenement, actionEvenement] = useActionState(
    creerEvenementRapideCalendrier.bind(null, jour),
    initialActionState
  );

  return (
    <div className="mt-4 rounded-sm border border-encre/15 bg-white/50 p-4">
      <div className="flex gap-1">
        <button
          type="button"
          onClick={() => setType("evenement")}
          className={`rounded-sm px-3 py-1.5 font-sans text-xs ${
            type === "evenement" ? "bg-encre text-ivoire" : "text-encre/70 hover:bg-encre/10"
          }`}
        >
          {t("ajouterEvenement")}
        </button>
        <button
          type="button"
          onClick={() => setType("tache")}
          className={`rounded-sm px-3 py-1.5 font-sans text-xs ${
            type === "tache" ? "bg-encre text-ivoire" : "text-encre/70 hover:bg-encre/10"
          }`}
        >
          {t("ajouterTache")}
        </button>
      </div>

      {type === "evenement" ? (
        <form action={actionEvenement} className="mt-3 space-y-3">
          {etatEvenement.error && (
            <p className="font-sans text-xs text-red-700">{etatEvenement.error}</p>
          )}
          <div>
            <label className={labelClass} htmlFor="qa-ev-titre">
              {t("titreChamp")}
            </label>
            <input id="qa-ev-titre" name="titre" required className={inputClass} />
            <FieldError messages={etatEvenement.fieldErrors?.titre} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass} htmlFor="qa-ev-heure">
                {t("heure")}
              </label>
              <input
                id="qa-ev-heure"
                name="heure"
                type="time"
                defaultValue="09:00"
                required
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass} htmlFor="qa-ev-lieu">
                {t("lieu")}
              </label>
              <input id="qa-ev-lieu" name="lieu" className={inputClass} />
            </div>
          </div>
          <SubmitButton>{t("ajouter")}</SubmitButton>
        </form>
      ) : (
        <form action={actionTache} className="mt-3 space-y-3">
          {etatTache.error && <p className="font-sans text-xs text-red-700">{etatTache.error}</p>}
          <div>
            <label className={labelClass} htmlFor="qa-ta-titre">
              {t("titreChamp")}
            </label>
            <input id="qa-ta-titre" name="titre" required className={inputClass} />
            <FieldError messages={etatTache.fieldErrors?.titre} />
          </div>
          <div>
            <label className={labelClass} htmlFor="qa-ta-priorite">
              {t("priorite")}
            </label>
            <select id="qa-ta-priorite" name="priorite" defaultValue="normale" className={selectClass}>
              <option value="basse">{t("prioriteBasse")}</option>
              <option value="normale">{t("prioriteNormale")}</option>
              <option value="haute">{t("prioriteHaute")}</option>
            </select>
          </div>
          <SubmitButton>{t("ajouter")}</SubmitButton>
        </form>
      )}
    </div>
  );
}
