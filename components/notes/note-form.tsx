"use client";

import { useActionState } from "react";
import { useTranslations } from "next-intl";
import type { NotePersonnelle } from "@prisma/client";
import { initialActionState, type ActionState } from "@/lib/actions/types";
import { FieldError } from "@/components/forms/field-error";
import { SubmitButton } from "@/components/forms/submit-button";
import { inputClass, labelClass } from "@/lib/ui";

type NoteFormAction = (
  prevState: ActionState,
  formData: FormData
) => Promise<ActionState>;

export function NoteForm({
  note,
  action,
}: {
  note?: NotePersonnelle;
  action: NoteFormAction;
}) {
  const t = useTranslations("app.notes");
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
          defaultValue={note?.titre ?? ""}
          className={inputClass}
        />
        <FieldError messages={state.fieldErrors?.titre} />
      </div>

      <div>
        <label className={labelClass} htmlFor="contenu">
          {t("contenu")}
        </label>
        <textarea
          id="contenu"
          name="contenu"
          rows={10}
          required
          defaultValue={note?.contenu ?? ""}
          className={inputClass}
        />
        <FieldError messages={state.fieldErrors?.contenu} />
      </div>

      <label className="flex items-center gap-2 font-sans text-sm text-encre">
        <input type="checkbox" name="epinglee" defaultChecked={note?.epinglee ?? false} />
        {t("epingler")}
      </label>

      <SubmitButton>{t("enregistrer")}</SubmitButton>
    </form>
  );
}
