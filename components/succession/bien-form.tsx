"use client";

import { useActionState } from "react";
import { useTranslations } from "next-intl";
import type { BienSuccession } from "@prisma/client";
import { initialActionState, type ActionState } from "@/lib/actions/types";
import { FieldError } from "@/components/forms/field-error";
import { SubmitButton } from "@/components/forms/submit-button";
import { inputClass, labelClass, selectClass } from "@/lib/ui";

type BienFormAction = (
  prevState: ActionState,
  formData: FormData
) => Promise<ActionState>;

type SerializedBien = Omit<BienSuccession, "valeurEstimee"> & { valeurEstimee: string | null };

export function BienForm({
  bien,
  documents,
  action,
}: {
  bien?: SerializedBien;
  documents: { id: string; titre: string }[];
  action: BienFormAction;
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

      <div>
        <label className={labelClass} htmlFor="nom">
          {t("nomChamp")}
        </label>
        <input
          id="nom"
          name="nom"
          required
          defaultValue={bien?.nom ?? ""}
          className={inputClass}
        />
        <FieldError messages={state.fieldErrors?.nom} />
      </div>

      <div>
        <label className={labelClass} htmlFor="description">
          {t("description")}
        </label>
        <textarea
          id="description"
          name="description"
          rows={3}
          defaultValue={bien?.description ?? ""}
          className={inputClass}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className={labelClass} htmlFor="valeurEstimee">
            {t("valeurEstimee")}
          </label>
          <input
            id="valeurEstimee"
            name="valeurEstimee"
            type="number"
            step="0.01"
            min="0"
            defaultValue={bien?.valeurEstimee ?? ""}
            className={`${inputClass} font-mono`}
          />
        </div>
        <div>
          <label className={labelClass} htmlFor="documentPersonnelId">
            {t("documentLie")}
          </label>
          <select
            id="documentPersonnelId"
            name="documentPersonnelId"
            defaultValue={bien?.documentPersonnelId ?? ""}
            className={selectClass}
          >
            <option value="">{t("aucunDocument")}</option>
            {documents.map((document) => (
              <option key={document.id} value={document.id}>
                {document.titre}
              </option>
            ))}
          </select>
        </div>
      </div>

      <SubmitButton>{t("enregistrer")}</SubmitButton>
    </form>
  );
}
