"use client";

import { useActionState } from "react";
import { useTranslations } from "next-intl";
import type { VoyagePersonnel } from "@prisma/client";
import { initialActionState, type ActionState } from "@/lib/actions/types";
import { FieldError } from "@/components/forms/field-error";
import { SubmitButton } from "@/components/forms/submit-button";
import { inputClass, labelClass, selectClass } from "@/lib/ui";

type VoyageFormAction = (
  prevState: ActionState,
  formData: FormData
) => Promise<ActionState>;

type SerializedVoyage = Omit<VoyagePersonnel, "budget"> & { budget: string | null };

function versDateInput(date: Date): string {
  const decalageMs = date.getTimezoneOffset() * 60 * 1000;
  return new Date(date.getTime() - decalageMs).toISOString().slice(0, 10);
}

export function VoyageForm({
  voyage,
  action,
}: {
  voyage?: SerializedVoyage;
  action: VoyageFormAction;
}) {
  const t = useTranslations("app.voyages");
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

      <div>
        <label className={labelClass} htmlFor="destination">
          {t("destination")}
        </label>
        <input
          id="destination"
          name="destination"
          required
          defaultValue={voyage?.destination ?? ""}
          className={inputClass}
        />
        <FieldError messages={state.fieldErrors?.destination} />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className={labelClass} htmlFor="dateDebut">
            {t("dateDebut")}
          </label>
          <input
            id="dateDebut"
            name="dateDebut"
            type="date"
            defaultValue={voyage?.dateDebut ? versDateInput(voyage.dateDebut) : ""}
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass} htmlFor="dateFin">
            {t("dateFin")}
          </label>
          <input
            id="dateFin"
            name="dateFin"
            type="date"
            defaultValue={voyage?.dateFin ? versDateInput(voyage.dateFin) : ""}
            className={inputClass}
          />
          <FieldError messages={state.fieldErrors?.dateFin} />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className={labelClass} htmlFor="budget">
            {t("budget")}
          </label>
          <input
            id="budget"
            name="budget"
            type="number"
            step="0.01"
            min="0"
            defaultValue={voyage?.budget ?? ""}
            className={`${inputClass} font-mono`}
          />
        </div>
        <div>
          <label className={labelClass} htmlFor="statut">
            {t("statut")}
          </label>
          <select
            id="statut"
            name="statut"
            defaultValue={voyage?.statut ?? "projet"}
            className={selectClass}
          >
            <option value="projet">{t("statutProjet")}</option>
            <option value="reserve">{t("statutReserve")}</option>
            <option value="en_cours">{t("statutEnCours")}</option>
            <option value="termine">{t("statutTermine")}</option>
          </select>
        </div>
      </div>

      <div>
        <label className={labelClass} htmlFor="notes">
          {t("notes")}
        </label>
        <textarea
          id="notes"
          name="notes"
          rows={4}
          defaultValue={voyage?.notes ?? ""}
          className={inputClass}
        />
      </div>

      <SubmitButton>{t("enregistrer")}</SubmitButton>
    </form>
  );
}
