"use client";

import { useActionState } from "react";
import { useTranslations } from "next-intl";
import type { EtapeParcours } from "@prisma/client";
import { initialActionState, type ActionState } from "@/lib/actions/types";
import { FieldError } from "@/components/forms/field-error";
import { SubmitButton } from "@/components/forms/submit-button";
import { inputClass, labelClass, selectClass } from "@/lib/ui";

type EtapeFormAction = (
  prevState: ActionState,
  formData: FormData
) => Promise<ActionState>;

function versDateInput(date: Date): string {
  const decalageMs = date.getTimezoneOffset() * 60 * 1000;
  return new Date(date.getTime() - decalageMs).toISOString().slice(0, 10);
}

export function EtapeForm({
  etape,
  action,
}: {
  etape?: EtapeParcours;
  action: EtapeFormAction;
}) {
  const t = useTranslations("app.carriere");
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
          <label className={labelClass} htmlFor="titre">
            {t("titreChamp")}
          </label>
          <input
            id="titre"
            name="titre"
            required
            defaultValue={etape?.titre ?? ""}
            className={inputClass}
          />
          <FieldError messages={state.fieldErrors?.titre} />
        </div>
        <div>
          <label className={labelClass} htmlFor="type">
            {t("type")}
          </label>
          <select id="type" name="type" defaultValue={etape?.type ?? "emploi"} className={selectClass}>
            <option value="emploi">{t("typeEmploi")}</option>
            <option value="formation">{t("typeFormation")}</option>
            <option value="certification">{t("typeCertification")}</option>
          </select>
        </div>
      </div>

      <div>
        <label className={labelClass} htmlFor="organisation">
          {t("organisation")}
        </label>
        <input
          id="organisation"
          name="organisation"
          defaultValue={etape?.organisation ?? ""}
          className={inputClass}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className={labelClass} htmlFor="dateDebut">
            {t("dateDebut")}
          </label>
          <input
            id="dateDebut"
            name="dateDebut"
            type="date"
            defaultValue={etape?.dateDebut ? versDateInput(etape.dateDebut) : ""}
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass} htmlFor="dateFin">
            {t("dateFin")}
          </label>
          <input
            id="dateFin"
            name="dateFin"
            type="date"
            defaultValue={etape?.dateFin ? versDateInput(etape.dateFin) : ""}
            className={inputClass}
          />
          <p className="mt-1 font-sans text-xs text-encre/70">{t("dateFinAide")}</p>
          <FieldError messages={state.fieldErrors?.dateFin} />
        </div>
      </div>

      <div>
        <label className={labelClass} htmlFor="description">
          {t("description")}
        </label>
        <textarea
          id="description"
          name="description"
          rows={4}
          defaultValue={etape?.description ?? ""}
          className={inputClass}
        />
      </div>

      <SubmitButton>{t("enregistrer")}</SubmitButton>
    </form>
  );
}
