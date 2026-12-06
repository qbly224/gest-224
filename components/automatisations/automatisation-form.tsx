"use client";

import { useActionState } from "react";
import { useTranslations } from "next-intl";
import type { AutomatisationPersonnelle } from "@prisma/client";
import { initialActionState, type ActionState } from "@/lib/actions/types";
import { FieldError } from "@/components/forms/field-error";
import { SubmitButton } from "@/components/forms/submit-button";
import { inputClass, labelClass } from "@/lib/ui";

type AutomatisationFormAction = (
  prevState: ActionState,
  formData: FormData
) => Promise<ActionState>;

const DECLENCHEURS = [
  "echeance_tache",
  "echeance_objectif",
  "assurance_vehicule",
  "controle_technique_vehicule",
  "depart_voyage",
] as const;

export function AutomatisationForm({
  automatisation,
  action,
}: {
  automatisation?: AutomatisationPersonnelle;
  action: AutomatisationFormAction;
}) {
  const t = useTranslations("app.automatisations");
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
          {t("nom")}
        </label>
        <input
          id="nom"
          name="nom"
          required
          defaultValue={automatisation?.nom ?? ""}
          className={inputClass}
        />
        <FieldError messages={state.fieldErrors?.nom} />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className={labelClass} htmlFor="declencheur">
            {t("declencheur")}
          </label>
          <select
            id="declencheur"
            name="declencheur"
            defaultValue={automatisation?.declencheur ?? "echeance_tache"}
            className={inputClass}
          >
            {DECLENCHEURS.map((valeur) => (
              <option key={valeur} value={valeur}>
                {t(`declencheurs.${valeur}`)}
              </option>
            ))}
          </select>
          <FieldError messages={state.fieldErrors?.declencheur} />
        </div>
        <div>
          <label className={labelClass} htmlFor="joursAvant">
            {t("joursAvant")}
          </label>
          <input
            id="joursAvant"
            name="joursAvant"
            type="number"
            min={0}
            max={90}
            required
            defaultValue={automatisation?.joursAvant ?? 1}
            className={inputClass}
          />
          <FieldError messages={state.fieldErrors?.joursAvant} />
        </div>
      </div>

      <p className="font-sans text-xs text-encre/60">{t("explication")}</p>

      <SubmitButton>{t("enregistrer")}</SubmitButton>
    </form>
  );
}
