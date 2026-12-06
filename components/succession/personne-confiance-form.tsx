"use client";

import { useActionState } from "react";
import { useTranslations } from "next-intl";
import type { PersonneConfianceSuccession } from "@prisma/client";
import { initialActionState, type ActionState } from "@/lib/actions/types";
import { FieldError } from "@/components/forms/field-error";
import { SubmitButton } from "@/components/forms/submit-button";
import { inputClass, labelClass, selectClass } from "@/lib/ui";

type PersonneFormAction = (
  prevState: ActionState,
  formData: FormData
) => Promise<ActionState>;

const ROLES = ["notaire", "executeur_testamentaire", "heritier", "autre"] as const;

export function PersonneConfianceForm({
  personne,
  action,
}: {
  personne?: PersonneConfianceSuccession;
  action: PersonneFormAction;
}) {
  const t = useTranslations("app.succession");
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

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className={labelClass} htmlFor="nom">
            {t("nomChamp")}
          </label>
          <input
            id="nom"
            name="nom"
            required
            defaultValue={personne?.nom ?? ""}
            className={inputClass}
          />
          <FieldError messages={state.fieldErrors?.nom} />
        </div>
        <div>
          <label className={labelClass} htmlFor="role">
            {t("role")}
          </label>
          <select
            id="role"
            name="role"
            defaultValue={personne?.role ?? "autre"}
            className={selectClass}
          >
            {ROLES.map((valeur) => (
              <option key={valeur} value={valeur}>
                {t(`roles.${valeur}`)}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className={labelClass} htmlFor="telephone">
            {t("telephone")}
          </label>
          <input
            id="telephone"
            name="telephone"
            defaultValue={personne?.telephone ?? ""}
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass} htmlFor="email">
            {t("email")}
          </label>
          <input
            id="email"
            name="email"
            type="email"
            defaultValue={personne?.email ?? ""}
            className={inputClass}
          />
          <FieldError messages={state.fieldErrors?.email} />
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
          defaultValue={personne?.notes ?? ""}
          className={inputClass}
        />
      </div>

      <SubmitButton>{t("enregistrer")}</SubmitButton>
    </form>
  );
}
