"use client";

import { useActionState } from "react";
import { useTranslations } from "next-intl";
import type { ActifPatrimonial } from "@prisma/client";
import { initialActionState, type ActionState } from "@/lib/actions/types";
import { FieldError } from "@/components/forms/field-error";
import { SubmitButton } from "@/components/forms/submit-button";
import { inputClass, labelClass, selectClass } from "@/lib/ui";

type ActifFormAction = (
  prevState: ActionState,
  formData: FormData
) => Promise<ActionState>;

type SerializedActif = Omit<ActifPatrimonial, "valeurActuelle"> & {
  valeurActuelle: string | null;
};

const TYPES = ["epargne", "placement", "immobilier", "autre"] as const;

export function ActifForm({
  actif,
  action,
}: {
  actif?: SerializedActif;
  action: ActifFormAction;
}) {
  const t = useTranslations("app.patrimoine");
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
        <label className={labelClass} htmlFor="nom">
          {t("nomChamp")}
        </label>
        <input
          id="nom"
          name="nom"
          required
          defaultValue={actif?.nom ?? ""}
          className={inputClass}
        />
        <FieldError messages={state.fieldErrors?.nom} />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className={labelClass} htmlFor="type">
            {t("type")}
          </label>
          <select
            id="type"
            name="type"
            defaultValue={actif?.type ?? "epargne"}
            className={selectClass}
          >
            {TYPES.map((valeur) => (
              <option key={valeur} value={valeur}>
                {t(`types.${valeur}`)}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className={labelClass} htmlFor="valeurActuelle">
            {t("valeurActuelle")}
          </label>
          <input
            id="valeurActuelle"
            name="valeurActuelle"
            type="number"
            step="0.01"
            min="0"
            defaultValue={actif?.valeurActuelle ?? ""}
            className={`${inputClass} font-mono`}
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
          defaultValue={actif?.notes ?? ""}
          className={inputClass}
        />
      </div>

      <SubmitButton>{t("enregistrer")}</SubmitButton>
    </form>
  );
}
