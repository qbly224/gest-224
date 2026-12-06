"use client";

import { useActionState } from "react";
import { useTranslations } from "next-intl";
import type { VetementPersonnel } from "@prisma/client";
import { initialActionState, type ActionState } from "@/lib/actions/types";
import { FieldError } from "@/components/forms/field-error";
import { SubmitButton } from "@/components/forms/submit-button";
import { inputClass, labelClass, selectClass } from "@/lib/ui";

type VetementFormAction = (
  prevState: ActionState,
  formData: FormData
) => Promise<ActionState>;

const CATEGORIES = ["haut", "bas", "chaussures", "exterieur", "accessoire", "autre"] as const;

export function VetementForm({
  vetement,
  action,
}: {
  vetement?: VetementPersonnel;
  action: VetementFormAction;
}) {
  const t = useTranslations("app.gardeRobe");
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
            defaultValue={vetement?.nom ?? ""}
            className={inputClass}
          />
          <FieldError messages={state.fieldErrors?.nom} />
        </div>
        <div>
          <label className={labelClass} htmlFor="categorie">
            {t("categorie")}
          </label>
          <select
            id="categorie"
            name="categorie"
            defaultValue={vetement?.categorie ?? "autre"}
            className={selectClass}
          >
            {CATEGORIES.map((valeur) => (
              <option key={valeur} value={valeur}>
                {t(`categories.${valeur}`)}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className={labelClass} htmlFor="taille">
            {t("taille")}
          </label>
          <input
            id="taille"
            name="taille"
            defaultValue={vetement?.taille ?? ""}
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass} htmlFor="couleur">
            {t("couleur")}
          </label>
          <input
            id="couleur"
            name="couleur"
            defaultValue={vetement?.couleur ?? ""}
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
          defaultValue={vetement?.notes ?? ""}
          className={inputClass}
        />
      </div>

      <SubmitButton>{t("enregistrer")}</SubmitButton>
    </form>
  );
}
