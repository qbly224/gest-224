"use client";

import { useActionState } from "react";
import { useTranslations } from "next-intl";
import type { VehiculePersonnel } from "@prisma/client";
import { initialActionState, type ActionState } from "@/lib/actions/types";
import { FieldError } from "@/components/forms/field-error";
import { SubmitButton } from "@/components/forms/submit-button";
import { inputClass, labelClass } from "@/lib/ui";

type VehiculeFormAction = (
  prevState: ActionState,
  formData: FormData
) => Promise<ActionState>;

function versDateInput(date: Date): string {
  const decalageMs = date.getTimezoneOffset() * 60 * 1000;
  return new Date(date.getTime() - decalageMs).toISOString().slice(0, 10);
}

export function VehiculeForm({
  vehicule,
  action,
}: {
  vehicule?: VehiculePersonnel;
  action: VehiculeFormAction;
}) {
  const t = useTranslations("app.vehicules");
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
          <label className={labelClass} htmlFor="marque">
            {t("marque")}
          </label>
          <input
            id="marque"
            name="marque"
            required
            defaultValue={vehicule?.marque ?? ""}
            className={inputClass}
          />
          <FieldError messages={state.fieldErrors?.marque} />
        </div>
        <div>
          <label className={labelClass} htmlFor="modele">
            {t("modele")}
          </label>
          <input
            id="modele"
            name="modele"
            required
            defaultValue={vehicule?.modele ?? ""}
            className={inputClass}
          />
          <FieldError messages={state.fieldErrors?.modele} />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className={labelClass} htmlFor="immatriculation">
            {t("immatriculation")}
          </label>
          <input
            id="immatriculation"
            name="immatriculation"
            defaultValue={vehicule?.immatriculation ?? ""}
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass} htmlFor="kilometrage">
            {t("kilometrage")}
          </label>
          <input
            id="kilometrage"
            name="kilometrage"
            type="number"
            min={0}
            defaultValue={vehicule?.kilometrage ?? ""}
            className={inputClass}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className={labelClass} htmlFor="dateAssurance">
            {t("dateAssurance")}
          </label>
          <input
            id="dateAssurance"
            name="dateAssurance"
            type="date"
            defaultValue={vehicule?.dateAssurance ? versDateInput(vehicule.dateAssurance) : ""}
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass} htmlFor="dateControleTechnique">
            {t("dateControleTechnique")}
          </label>
          <input
            id="dateControleTechnique"
            name="dateControleTechnique"
            type="date"
            defaultValue={
              vehicule?.dateControleTechnique ? versDateInput(vehicule.dateControleTechnique) : ""
            }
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
          defaultValue={vehicule?.notes ?? ""}
          className={inputClass}
        />
      </div>

      <SubmitButton>{t("enregistrer")}</SubmitButton>
    </form>
  );
}
