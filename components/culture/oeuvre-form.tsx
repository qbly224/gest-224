"use client";

import { useActionState, useState } from "react";
import { useTranslations } from "next-intl";
import type { OeuvreCulturelle } from "@prisma/client";
import { initialActionState, type ActionState } from "@/lib/actions/types";
import { FieldError } from "@/components/forms/field-error";
import { SubmitButton } from "@/components/forms/submit-button";
import { inputClass, labelClass, selectClass } from "@/lib/ui";

type OeuvreFormAction = (
  prevState: ActionState,
  formData: FormData
) => Promise<ActionState>;

export function OeuvreForm({
  oeuvre,
  action,
}: {
  oeuvre?: OeuvreCulturelle;
  action: OeuvreFormAction;
}) {
  const t = useTranslations("app.culture");
  const [state, formAction] = useActionState(action, initialActionState);
  const [statut, setStatut] = useState(oeuvre?.statut ?? "a_decouvrir");

  return (
    <form action={formAction} className="mt-6 space-y-6">
      {state.success && (
        <p className="rounded-sm bg-encre/10 px-3 py-2 font-sans text-sm text-encre">
          {t("enregistre")}
        </p>
      )}
      {state.error && (
        <p className="rounded-sm bg-red-50 px-3 py-2 font-sans text-sm text-red-700">
          {state.error}
        </p>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className={labelClass} htmlFor="titre">
            {t("titreChamp")}
          </label>
          <input
            id="titre"
            name="titre"
            required
            defaultValue={oeuvre?.titre ?? ""}
            className={inputClass}
          />
          <FieldError messages={state.fieldErrors?.titre} />
        </div>
        <div>
          <label className={labelClass} htmlFor="type">
            {t("type")}
          </label>
          <select id="type" name="type" defaultValue={oeuvre?.type ?? "livre"} className={selectClass}>
            <option value="livre">{t("typeLivre")}</option>
            <option value="film">{t("typeFilm")}</option>
            <option value="serie">{t("typeSerie")}</option>
            <option value="podcast">{t("typePodcast")}</option>
            <option value="documentaire">{t("typeDocumentaire")}</option>
            <option value="jeu_video">{t("typeJeuVideo")}</option>
            <option value="musique">{t("typeMusique")}</option>
            <option value="autre">{t("typeAutre")}</option>
          </select>
        </div>
      </div>

      <div>
        <label className={labelClass} htmlFor="auteur">
          {t("auteur")}
        </label>
        <input
          id="auteur"
          name="auteur"
          defaultValue={oeuvre?.auteur ?? ""}
          className={inputClass}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className={labelClass} htmlFor="statut">
            {t("statut")}
          </label>
          <select
            id="statut"
            name="statut"
            defaultValue={oeuvre?.statut ?? "a_decouvrir"}
            onChange={(e) => setStatut(e.target.value as typeof statut)}
            className={selectClass}
          >
            <option value="a_decouvrir">{t("statutADecouvrir")}</option>
            <option value="en_cours">{t("statutEnCours")}</option>
            <option value="termine">{t("statutTermine")}</option>
            <option value="abandonne">{t("statutAbandonne")}</option>
          </select>
        </div>
        <div>
          <label className={labelClass} htmlFor="note">
            {t("note")}
          </label>
          <select id="note" name="note" defaultValue={oeuvre?.note ?? ""} className={selectClass}>
            <option value="">{t("sansNote")}</option>
            {[1, 2, 3, 4, 5].map((n) => (
              <option key={n} value={n}>
                {"★".repeat(n)}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className={labelClass} htmlFor="progression">
          {t("progressionChamp")}
        </label>
        <input
          id="progression"
          name="progression"
          placeholder={t("progressionPlaceholder")}
          defaultValue={oeuvre?.progression ?? ""}
          className={inputClass}
        />
      </div>

      <div>
        <label className={labelClass} htmlFor="notes">
          {statut === "termine" ? t("resumeChamp") : t("notesChamp")}
        </label>
        <textarea
          id="notes"
          name="notes"
          rows={3}
          defaultValue={oeuvre?.notes ?? ""}
          className={inputClass}
        />
      </div>

      <SubmitButton>{t("enregistrer")}</SubmitButton>
    </form>
  );
}
