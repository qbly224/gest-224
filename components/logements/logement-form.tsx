"use client";

import { useActionState } from "react";
import { useTranslations } from "next-intl";
import type { LogementPersonnel } from "@prisma/client";
import { initialActionState, type ActionState } from "@/lib/actions/types";
import { FieldError } from "@/components/forms/field-error";
import { SubmitButton } from "@/components/forms/submit-button";
import { inputClass, labelClass, selectClass } from "@/lib/ui";

type LogementFormAction = (
  prevState: ActionState,
  formData: FormData
) => Promise<ActionState>;

export function LogementForm({
  logement,
  action,
}: {
  logement?: LogementPersonnel;
  action: LogementFormAction;
}) {
  const t = useTranslations("app.logements");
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
            defaultValue={logement?.nom ?? ""}
            className={inputClass}
          />
          <FieldError messages={state.fieldErrors?.nom} />
        </div>
        <div>
          <label className={labelClass} htmlFor="type">
            {t("type")}
          </label>
          <select
            id="type"
            name="type"
            defaultValue={logement?.type ?? "principale"}
            className={selectClass}
          >
            <option value="principale">{t("typePrincipale")}</option>
            <option value="secondaire">{t("typeSecondaire")}</option>
            <option value="locatif">{t("typeLocatif")}</option>
            <option value="autre">{t("typeAutre")}</option>
          </select>
        </div>
      </div>

      <div>
        <label className={labelClass} htmlFor="adresse">
          {t("adresse")}
        </label>
        <input
          id="adresse"
          name="adresse"
          defaultValue={logement?.adresse ?? ""}
          className={inputClass}
        />
      </div>

      <div>
        <label className={labelClass} htmlFor="notes">
          {t("notes")}
        </label>
        <textarea
          id="notes"
          name="notes"
          rows={3}
          defaultValue={logement?.notes ?? ""}
          className={inputClass}
        />
      </div>

      <SubmitButton>{t("enregistrer")}</SubmitButton>
    </form>
  );
}
