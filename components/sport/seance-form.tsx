"use client";

import { useActionState } from "react";
import { useTranslations } from "next-intl";
import type { SeanceSportive } from "@prisma/client";
import { initialActionState, type ActionState } from "@/lib/actions/types";
import { FieldError } from "@/components/forms/field-error";
import { SubmitButton } from "@/components/forms/submit-button";
import { inputClass, labelClass } from "@/lib/ui";

type SeanceFormAction = (
  prevState: ActionState,
  formData: FormData
) => Promise<ActionState>;

function versDateInput(date: Date): string {
  const decalageMs = date.getTimezoneOffset() * 60 * 1000;
  return new Date(date.getTime() - decalageMs).toISOString().slice(0, 10);
}

export function SeanceForm({
  seance,
  action,
}: {
  seance?: SeanceSportive;
  action: SeanceFormAction;
}) {
  const t = useTranslations("app.sport");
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
        <label className={labelClass} htmlFor="activite">
          {t("activite")}
        </label>
        <input
          id="activite"
          name="activite"
          required
          placeholder={t("activitePlaceholder")}
          defaultValue={seance?.activite ?? ""}
          className={inputClass}
        />
        <FieldError messages={state.fieldErrors?.activite} />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className={labelClass} htmlFor="date">
            {t("date")}
          </label>
          <input
            id="date"
            name="date"
            type="date"
            required
            defaultValue={versDateInput(seance?.date ?? new Date())}
            className={inputClass}
          />
          <FieldError messages={state.fieldErrors?.date} />
        </div>
        <div>
          <label className={labelClass} htmlFor="dureeMinutes">
            {t("duree")}
          </label>
          <input
            id="dureeMinutes"
            name="dureeMinutes"
            type="number"
            min={0}
            defaultValue={seance?.dureeMinutes ?? ""}
            className={inputClass}
          />
        </div>
      </div>

      <div>
        <label className={labelClass} htmlFor="notes">
          {t("notes")}
        </label>
        <textarea
          id="notes"
          name="notes"
          rows={3}
          defaultValue={seance?.notes ?? ""}
          className={inputClass}
        />
      </div>

      <SubmitButton>{t("enregistrer")}</SubmitButton>
    </form>
  );
}
