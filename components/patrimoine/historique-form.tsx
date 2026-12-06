"use client";

import { useActionState } from "react";
import { useTranslations } from "next-intl";
import { initialActionState, type ActionState } from "@/lib/actions/types";
import { FieldError } from "@/components/forms/field-error";
import { SubmitButton } from "@/components/forms/submit-button";
import { inputClass, labelClass } from "@/lib/ui";

type HistoriqueFormAction = (
  prevState: ActionState,
  formData: FormData
) => Promise<ActionState>;

export function HistoriqueForm({ action }: { action: HistoriqueFormAction }) {
  const t = useTranslations("app.patrimoine");
  const [state, formAction] = useActionState(action, initialActionState);

  return (
    <form action={formAction} className="mt-4 flex flex-wrap items-end gap-4">
      <div>
        <label className={labelClass} htmlFor="date">
          {t("dateValeur")}
        </label>
        <input id="date" name="date" type="date" required className={inputClass} />
        <FieldError messages={state.fieldErrors?.date} />
      </div>
      <div>
        <label className={labelClass} htmlFor="valeur">
          {t("valeurHistorique")}
        </label>
        <input
          id="valeur"
          name="valeur"
          type="number"
          step="0.01"
          min="0"
          required
          className={`${inputClass} font-mono`}
        />
        <FieldError messages={state.fieldErrors?.valeur} />
      </div>
      <SubmitButton>{t("ajouterValeur")}</SubmitButton>
      {state.error && <p className="font-sans text-sm text-red-700">{state.error}</p>}
    </form>
  );
}
