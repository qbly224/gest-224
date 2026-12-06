"use client";

import { useActionState } from "react";
import { useTranslations } from "next-intl";
import type { PlantePersonnelle } from "@prisma/client";
import { initialActionState, type ActionState } from "@/lib/actions/types";
import { FieldError } from "@/components/forms/field-error";
import { SubmitButton } from "@/components/forms/submit-button";
import { inputClass, labelClass } from "@/lib/ui";

type PlanteFormAction = (
  prevState: ActionState,
  formData: FormData
) => Promise<ActionState>;

function versDateInput(date: Date): string {
  const decalageMs = date.getTimezoneOffset() * 60 * 1000;
  return new Date(date.getTime() - decalageMs).toISOString().slice(0, 10);
}

export function PlanteForm({
  plante,
  action,
}: {
  plante?: PlantePersonnelle;
  action: PlanteFormAction;
}) {
  const t = useTranslations("app.jardinage");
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
            defaultValue={plante?.nom ?? ""}
            className={inputClass}
          />
          <FieldError messages={state.fieldErrors?.nom} />
        </div>
        <div>
          <label className={labelClass} htmlFor="espece">
            {t("espece")}
          </label>
          <input
            id="espece"
            name="espece"
            defaultValue={plante?.espece ?? ""}
            className={inputClass}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className={labelClass} htmlFor="emplacement">
            {t("emplacement")}
          </label>
          <input
            id="emplacement"
            name="emplacement"
            defaultValue={plante?.emplacement ?? ""}
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass} htmlFor="frequenceArrosageJours">
            {t("frequenceArrosage")}
          </label>
          <input
            id="frequenceArrosageJours"
            name="frequenceArrosageJours"
            type="number"
            min={0}
            max={365}
            defaultValue={plante?.frequenceArrosageJours ?? ""}
            className={inputClass}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className={labelClass} htmlFor="dernierArrosage">
            {t("dernierArrosage")}
          </label>
          <input
            id="dernierArrosage"
            name="dernierArrosage"
            type="date"
            defaultValue={plante?.dernierArrosage ? versDateInput(plante.dernierArrosage) : ""}
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass} htmlFor="derniereTaille">
            {t("derniereTaille")}
          </label>
          <input
            id="derniereTaille"
            name="derniereTaille"
            type="date"
            defaultValue={plante?.derniereTaille ? versDateInput(plante.derniereTaille) : ""}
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
          defaultValue={plante?.notes ?? ""}
          className={inputClass}
        />
      </div>

      <SubmitButton>{t("enregistrer")}</SubmitButton>
    </form>
  );
}
