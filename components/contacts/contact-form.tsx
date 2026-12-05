"use client";

import { useActionState } from "react";
import { useTranslations } from "next-intl";
import type { ContactPersonnel } from "@prisma/client";
import { initialActionState, type ActionState } from "@/lib/actions/types";
import { FieldError } from "@/components/forms/field-error";
import { SubmitButton } from "@/components/forms/submit-button";
import { inputClass, labelClass, selectClass } from "@/lib/ui";

type ContactFormAction = (
  prevState: ActionState,
  formData: FormData
) => Promise<ActionState>;

function versDateInput(date: Date): string {
  const decalageMs = date.getTimezoneOffset() * 60 * 1000;
  return new Date(date.getTime() - decalageMs).toISOString().slice(0, 10);
}

export function ContactForm({
  contact,
  action,
}: {
  contact?: ContactPersonnel;
  action: ContactFormAction;
}) {
  const t = useTranslations("app.contacts");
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
          <label className={labelClass} htmlFor="prenom">
            {t("prenom")}
          </label>
          <input
            id="prenom"
            name="prenom"
            required
            defaultValue={contact?.prenom ?? ""}
            className={inputClass}
          />
          <FieldError messages={state.fieldErrors?.prenom} />
        </div>
        <div>
          <label className={labelClass} htmlFor="nom">
            {t("nom")}
          </label>
          <input id="nom" name="nom" defaultValue={contact?.nom ?? ""} className={inputClass} />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className={labelClass} htmlFor="relation">
            {t("relation")}
          </label>
          <select
            id="relation"
            name="relation"
            defaultValue={contact?.relation ?? "ami"}
            className={selectClass}
          >
            <option value="famille">{t("relationFamille")}</option>
            <option value="ami">{t("relationAmi")}</option>
            <option value="collegue">{t("relationCollegue")}</option>
            <option value="connaissance">{t("relationConnaissance")}</option>
            <option value="autre">{t("relationAutre")}</option>
          </select>
        </div>
        <div>
          <label className={labelClass} htmlFor="dateAnniversaire">
            {t("dateAnniversaire")}
          </label>
          <input
            id="dateAnniversaire"
            name="dateAnniversaire"
            type="date"
            defaultValue={contact?.dateAnniversaire ? versDateInput(contact.dateAnniversaire) : ""}
            className={inputClass}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className={labelClass} htmlFor="email">
            {t("email")}
          </label>
          <input id="email" name="email" type="email" defaultValue={contact?.email ?? ""} className={inputClass} />
          <FieldError messages={state.fieldErrors?.email} />
        </div>
        <div>
          <label className={labelClass} htmlFor="telephone">
            {t("telephone")}
          </label>
          <input
            id="telephone"
            name="telephone"
            defaultValue={contact?.telephone ?? ""}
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
          defaultValue={contact?.notes ?? ""}
          className={inputClass}
        />
      </div>

      <SubmitButton>{t("enregistrer")}</SubmitButton>
    </form>
  );
}
