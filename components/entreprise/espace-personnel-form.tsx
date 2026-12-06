"use client";

import { useActionState } from "react";
import { useTranslations } from "next-intl";
import { renommerEspacePersonnel } from "@/lib/actions/entreprise";
import { initialActionState } from "@/lib/actions/types";
import { FieldError } from "@/components/forms/field-error";
import { SubmitButton } from "@/components/forms/submit-button";
import { inputClass, labelClass } from "@/lib/ui";

export function EspacePersonnelForm({ nomEspace }: { nomEspace: string }) {
  const t = useTranslations("app.entreprise");
  const [state, formAction] = useActionState(renommerEspacePersonnel, initialActionState);

  return (
    <form action={formAction} className="mt-6 space-y-4">
      {state.success && (
        <p className="rounded-sm bg-encre/10 px-3 py-2 font-sans text-sm text-encre">
          {t("enregistreEspace")}
        </p>
      )}
      {state.error && (
        <p className="rounded-sm bg-red-50 px-3 py-2 font-sans text-sm text-red-700">
          {state.error}
        </p>
      )}

      <div>
        <label className={labelClass} htmlFor="raisonSociale">
          {t("nomEspacePersonnel")}
        </label>
        <input
          id="raisonSociale"
          name="raisonSociale"
          required
          defaultValue={nomEspace}
          className={inputClass}
        />
        <FieldError messages={state.fieldErrors?.raisonSociale} />
      </div>

      <SubmitButton>{t("enregistrer")}</SubmitButton>
    </form>
  );
}
