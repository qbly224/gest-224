"use client";

import { useActionState } from "react";
import { useTranslations } from "next-intl";
import { initialActionState, type ActionState } from "@/lib/actions/types";
import { FieldError } from "@/components/forms/field-error";
import { SubmitButton } from "@/components/forms/submit-button";
import { inputClass, labelClass, selectClass } from "@/lib/ui";

type SuiviFormAction = (
  prevState: ActionState,
  formData: FormData
) => Promise<ActionState>;

// Valeurs déjà déchiffrées par la page (Server Component) avant d'arriver
// ici - ce composant client ne manipule jamais de clé de chiffrement.
type SuiviDechiffre = {
  dateDebut: Date;
  dateFin: Date | null;
  intensite: string | null;
  symptomes: string | null;
  humeur: string | null;
  notes: string | null;
};

function versDateInput(date: Date): string {
  const decalageMs = date.getTimezoneOffset() * 60 * 1000;
  return new Date(date.getTime() - decalageMs).toISOString().slice(0, 10);
}

export function SuiviCycleForm({
  suivi,
  action,
}: {
  suivi?: SuiviDechiffre;
  action: SuiviFormAction;
}) {
  const t = useTranslations("app.santeFeminine");
  const [state, formAction] = useActionState(action, initialActionState);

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

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label className={labelClass} htmlFor="dateDebut">
            {t("dateDebut")}
          </label>
          <input
            id="dateDebut"
            name="dateDebut"
            type="date"
            required
            defaultValue={versDateInput(suivi?.dateDebut ?? new Date())}
            className={inputClass}
          />
          <FieldError messages={state.fieldErrors?.dateDebut} />
        </div>
        <div>
          <label className={labelClass} htmlFor="dateFin">
            {t("dateFin")}
          </label>
          <input
            id="dateFin"
            name="dateFin"
            type="date"
            defaultValue={suivi?.dateFin ? versDateInput(suivi.dateFin) : ""}
            className={inputClass}
          />
          <FieldError messages={state.fieldErrors?.dateFin} />
        </div>
        <div>
          <label className={labelClass} htmlFor="intensite">
            {t("intensite")}
          </label>
          <select
            id="intensite"
            name="intensite"
            defaultValue={suivi?.intensite ?? ""}
            className={selectClass}
          >
            <option value="">{t("intensiteNonRenseignee")}</option>
            <option value="legere">{t("intensiteLegere")}</option>
            <option value="moyenne">{t("intensiteMoyenne")}</option>
            <option value="forte">{t("intensiteForte")}</option>
          </select>
        </div>
      </div>

      <div>
        <label className={labelClass} htmlFor="symptomes">
          {t("symptomes")}
        </label>
        <textarea
          id="symptomes"
          name="symptomes"
          rows={3}
          defaultValue={suivi?.symptomes ?? ""}
          className={inputClass}
        />
      </div>

      <div>
        <label className={labelClass} htmlFor="humeur">
          {t("humeur")}
        </label>
        <input id="humeur" name="humeur" defaultValue={suivi?.humeur ?? ""} className={inputClass} />
      </div>

      <div>
        <label className={labelClass} htmlFor="notes">
          {t("notes")}
        </label>
        <textarea
          id="notes"
          name="notes"
          rows={3}
          defaultValue={suivi?.notes ?? ""}
          className={inputClass}
        />
      </div>

      <SubmitButton>{t("enregistrer")}</SubmitButton>
    </form>
  );
}
