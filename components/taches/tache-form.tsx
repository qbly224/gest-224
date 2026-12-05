"use client";

import { useActionState } from "react";
import { useTranslations } from "next-intl";
import type { Tache } from "@prisma/client";
import { initialActionState, type ActionState } from "@/lib/actions/types";
import { FieldError } from "@/components/forms/field-error";
import { SubmitButton } from "@/components/forms/submit-button";
import { inputClass, labelClass, selectClass } from "@/lib/ui";

type TacheFormAction = (
  prevState: ActionState,
  formData: FormData
) => Promise<ActionState>;

function versDateInput(date: Date): string {
  const decalageMs = date.getTimezoneOffset() * 60 * 1000;
  return new Date(date.getTime() - decalageMs).toISOString().slice(0, 10);
}

export function TacheForm({
  tache,
  action,
}: {
  tache?: Tache;
  action: TacheFormAction;
}) {
  const t = useTranslations("app.taches");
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
        <label className={labelClass} htmlFor="titre">
          {t("titreChamp")}
        </label>
        <input
          id="titre"
          name="titre"
          required
          defaultValue={tache?.titre ?? ""}
          className={inputClass}
        />
        <FieldError messages={state.fieldErrors?.titre} />
      </div>

      <div>
        <label className={labelClass} htmlFor="description">
          {t("description")}
        </label>
        <textarea
          id="description"
          name="description"
          rows={3}
          defaultValue={tache?.description ?? ""}
          className={inputClass}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label className={labelClass} htmlFor="echeance">
            {t("echeance")}
          </label>
          <input
            id="echeance"
            name="echeance"
            type="date"
            defaultValue={tache?.echeance ? versDateInput(tache.echeance) : ""}
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass} htmlFor="priorite">
            {t("priorite")}
          </label>
          <select
            id="priorite"
            name="priorite"
            defaultValue={tache?.priorite ?? "normale"}
            className={selectClass}
          >
            <option value="basse">{t("prioriteBasse")}</option>
            <option value="normale">{t("prioriteNormale")}</option>
            <option value="haute">{t("prioriteHaute")}</option>
          </select>
        </div>
        <div>
          <label className={labelClass} htmlFor="statut">
            {t("statut")}
          </label>
          <select
            id="statut"
            name="statut"
            defaultValue={tache?.statut ?? "a_faire"}
            className={selectClass}
          >
            <option value="a_faire">{t("statutAFaire")}</option>
            <option value="en_cours">{t("statutEnCours")}</option>
            <option value="terminee">{t("statutTerminee")}</option>
          </select>
        </div>
      </div>

      <SubmitButton>{t("enregistrer")}</SubmitButton>
    </form>
  );
}
