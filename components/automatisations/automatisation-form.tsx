"use client";

import { useActionState, useState } from "react";
import { useTranslations } from "next-intl";
import type { AutomatisationPersonnelle, TypeCompte } from "@prisma/client";
import { initialActionState, type ActionState } from "@/lib/actions/types";
import { DECLENCHEURS } from "@/lib/automatisations/declencheurs";
import { FieldError } from "@/components/forms/field-error";
import { SubmitButton } from "@/components/forms/submit-button";
import { inputClass, labelClass } from "@/lib/ui";

type AutomatisationFormAction = (
  prevState: ActionState,
  formData: FormData
) => Promise<ActionState>;

export function AutomatisationForm({
  typeCompte,
  automatisation,
  action,
}: {
  typeCompte: TypeCompte;
  automatisation?: AutomatisationPersonnelle;
  action: AutomatisationFormAction;
}) {
  const t = useTranslations("app.automatisations");
  const [state, formAction] = useActionState(action, initialActionState);
  const choix = DECLENCHEURS[typeCompte];
  const [cle, setCle] = useState<string>(automatisation?.declencheur ?? choix[0].cle);
  const declencheur = choix.find((d) => d.cle === cle) ?? choix[0];
  const apres = declencheur.sens === "apres";

  return (
    <form action={formAction} className="mt-6 space-y-6">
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
            value={cle}
            onChange={(e) => setCle(e.target.value)}
            className={inputClass}
          >
            {choix.map((d) => (
              <option key={d.cle} value={d.cle}>
                {t(`declencheurs.${d.cle}`)}
              </option>
            ))}
          </select>
          <FieldError messages={state.fieldErrors?.declencheur} />
        </div>
        <div>
          <label className={labelClass} htmlFor="joursAvant">
            {apres ? t("joursApres") : t("joursAvant")}
          </label>
          <input
            id="joursAvant"
            name="joursAvant"
            type="number"
            min={apres ? 1 : 0}
            max={90}
            required
            defaultValue={automatisation?.joursAvant ?? declencheur.joursModele}
            className={inputClass}
          />
          <FieldError messages={state.fieldErrors?.joursAvant} />
        </div>
      </div>

      {declencheur.peutPrevenir && (
        <label className="flex items-start gap-3 font-sans text-sm text-encre">
          <input
            type="checkbox"
            name="prevenirConcernes"
            defaultChecked={automatisation?.prevenirConcernes ?? false}
            className="mt-1"
          />
          <span>
            {t(`prevenir.${declencheur.cle}`)}
            <span className="block text-xs text-encre/70">{t("prevenirAide")}</span>
          </span>
        </label>
      )}

      <p className="font-sans text-xs text-encre/60">{apres ? t("explicationApres") : t("explication")}</p>

      <SubmitButton>{t("enregistrer")}</SubmitButton>
    </form>
  );
}
