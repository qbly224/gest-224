"use client";

import { useActionState } from "react";
import { useTranslations } from "next-intl";
import { genererProgrammeSportif } from "@/lib/actions/seances-sportives";
import { initialActionState } from "@/lib/actions/types";
import { SubmitButton } from "@/components/forms/submit-button";
import { FieldError } from "@/components/forms/field-error";
import { inputClass, labelClass, selectClass } from "@/lib/ui";
import { PROGRAMMES_SPORTIFS } from "@/lib/coaching/programmes-sportifs";

function prochainLundi(): string {
  const date = new Date();
  const jour = date.getDay();
  const decalage = jour === 1 ? 7 : ((8 - jour) % 7) || 7;
  date.setDate(date.getDate() + decalage);
  return date.toISOString().slice(0, 10);
}

export function ProgrammeForm() {
  const t = useTranslations("app.sport");
  const [state, formAction] = useActionState(genererProgrammeSportif, initialActionState);

  return (
    <form action={formAction} className="mt-6 max-w-lg space-y-6">
      {state.error && (
        <p className="rounded-sm bg-red-50 px-3 py-2 font-sans text-sm text-red-700">
          {state.error}
        </p>
      )}

      <div>
        <label className={labelClass} htmlFor="programmeId">
          {t("programmeChoix")}
        </label>
        <select id="programmeId" name="programmeId" required className={selectClass}>
          {PROGRAMMES_SPORTIFS.map((p) => (
            <option key={p.id} value={p.id}>
              {p.label}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-2">
        {PROGRAMMES_SPORTIFS.map((p) => (
          <p key={p.id} className="font-sans text-xs text-encre/60">
            <span className="font-medium text-encre/80">{p.label}</span> : {p.description}
          </p>
        ))}
      </div>

      <div>
        <label className={labelClass} htmlFor="dateDebut">
          {t("programmeDateDebut")}
        </label>
        <input
          id="dateDebut"
          name="dateDebut"
          type="date"
          required
          defaultValue={prochainLundi()}
          className={inputClass}
        />
        <FieldError messages={state.fieldErrors?.dateDebut} />
      </div>

      <SubmitButton>{t("programmeGenerer")}</SubmitButton>
    </form>
  );
}
