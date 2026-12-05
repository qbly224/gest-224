"use client";

import { useActionState } from "react";
import { useTranslations } from "next-intl";
import type { ObjetPersonnel } from "@prisma/client";
import { initialActionState, type ActionState } from "@/lib/actions/types";
import { FieldError } from "@/components/forms/field-error";
import { SubmitButton } from "@/components/forms/submit-button";
import { inputClass, labelClass, selectClass } from "@/lib/ui";

type ObjetFormAction = (
  prevState: ActionState,
  formData: FormData
) => Promise<ActionState>;

type SerializedObjet = Omit<ObjetPersonnel, "prix"> & { prix: string | null };

function versDateInput(date: Date): string {
  const decalageMs = date.getTimezoneOffset() * 60 * 1000;
  return new Date(date.getTime() - decalageMs).toISOString().slice(0, 10);
}

export function ObjetForm({
  objet,
  action,
}: {
  objet?: SerializedObjet;
  action: ObjetFormAction;
}) {
  const t = useTranslations("app.achats");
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
            defaultValue={objet?.nom ?? ""}
            className={inputClass}
          />
          <FieldError messages={state.fieldErrors?.nom} />
        </div>
        <div>
          <label className={labelClass} htmlFor="statut">
            {t("statut")}
          </label>
          <select
            id="statut"
            name="statut"
            defaultValue={objet?.statut ?? "souhaite"}
            className={selectClass}
          >
            <option value="souhaite">{t("statutSouhaite")}</option>
            <option value="achete">{t("statutAchete")}</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label className={labelClass} htmlFor="prix">
            {t("prix")}
          </label>
          <input
            id="prix"
            name="prix"
            type="number"
            step="0.01"
            min="0"
            defaultValue={objet?.prix ?? ""}
            className={`${inputClass} font-mono`}
          />
        </div>
        <div>
          <label className={labelClass} htmlFor="dateAchat">
            {t("dateAchat")}
          </label>
          <input
            id="dateAchat"
            name="dateAchat"
            type="date"
            defaultValue={objet?.dateAchat ? versDateInput(objet.dateAchat) : ""}
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass} htmlFor="finGarantie">
            {t("finGarantie")}
          </label>
          <input
            id="finGarantie"
            name="finGarantie"
            type="date"
            defaultValue={objet?.finGarantie ? versDateInput(objet.finGarantie) : ""}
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
          defaultValue={objet?.notes ?? ""}
          className={inputClass}
        />
      </div>

      <SubmitButton>{t("enregistrer")}</SubmitButton>
    </form>
  );
}
