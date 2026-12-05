"use client";

import { useActionState } from "react";
import { useTranslations } from "next-intl";
import type { RendezVousSante } from "@prisma/client";
import { initialActionState, type ActionState } from "@/lib/actions/types";
import { FieldError } from "@/components/forms/field-error";
import { SubmitButton } from "@/components/forms/submit-button";
import { inputClass, labelClass } from "@/lib/ui";

type RendezVousFormAction = (
  prevState: ActionState,
  formData: FormData
) => Promise<ActionState>;

function versDateTimeInput(date: Date): string {
  const decalageMs = date.getTimezoneOffset() * 60 * 1000;
  return new Date(date.getTime() - decalageMs).toISOString().slice(0, 16);
}

export function RendezVousForm({
  rendezVous,
  action,
}: {
  rendezVous?: RendezVousSante;
  action: RendezVousFormAction;
}) {
  const t = useTranslations("app.sante");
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
        <label className={labelClass} htmlFor="motif">
          {t("motif")}
        </label>
        <input
          id="motif"
          name="motif"
          required
          placeholder={t("motifPlaceholder")}
          defaultValue={rendezVous?.motif ?? ""}
          className={inputClass}
        />
        <FieldError messages={state.fieldErrors?.motif} />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className={labelClass} htmlFor="professionnel">
            {t("professionnel")}
          </label>
          <input
            id="professionnel"
            name="professionnel"
            defaultValue={rendezVous?.professionnel ?? ""}
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass} htmlFor="date">
            {t("date")}
          </label>
          <input
            id="date"
            name="date"
            type="datetime-local"
            required
            defaultValue={versDateTimeInput(rendezVous?.date ?? new Date())}
            className={inputClass}
          />
          <FieldError messages={state.fieldErrors?.date} />
        </div>
      </div>

      <div>
        <label className={labelClass} htmlFor="lieu">
          {t("lieu")}
        </label>
        <input
          id="lieu"
          name="lieu"
          defaultValue={rendezVous?.lieu ?? ""}
          className={inputClass}
        />
      </div>

      <div>
        <label className={labelClass} htmlFor="notes">
          {t("notes")}
        </label>
        <textarea
          id="notes"
          name="notes"
          rows={3}
          defaultValue={rendezVous?.notes ?? ""}
          className={inputClass}
        />
      </div>

      <SubmitButton>{t("enregistrer")}</SubmitButton>
    </form>
  );
}
