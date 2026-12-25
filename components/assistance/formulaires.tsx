"use client";

import { useActionState, useEffect, useRef } from "react";
import { useTranslations } from "next-intl";
import { creerDemande } from "@/lib/actions/assistance";
import { initialActionState, type ActionState } from "@/lib/actions/types";
import { CATEGORIES_ASSISTANCE } from "@/lib/validation/assistance";
import { FieldError } from "@/components/forms/field-error";
import { SubmitButton } from "@/components/forms/submit-button";
import { inputClass, labelClass, selectClass } from "@/lib/ui";

function Erreur({ etat }: { etat: ActionState }) {
  if (!etat.error) return null;
  return (
    <p role="alert" className="rounded-sm bg-red-50 px-3 py-2 font-sans text-sm text-red-700">
      {etat.error}
    </p>
  );
}

export function DemandeForm() {
  const t = useTranslations("app.assistance");
  const [etat, action] = useActionState(creerDemande, initialActionState);

  return (
    <form action={action} className="max-w-xl space-y-4">
      <Erreur etat={etat} />
      <div>
        <label className={labelClass} htmlFor="sujet">{t("sujet")}</label>
        <input id="sujet" name="sujet" required minLength={3} maxLength={120} className={inputClass} />
        <FieldError messages={etat.fieldErrors?.sujet} />
      </div>
      <div>
        <label className={labelClass} htmlFor="categorie">{t("categorie")}</label>
        <select id="categorie" name="categorie" className={selectClass}>
          {CATEGORIES_ASSISTANCE.map((c) => (
            <option key={c} value={c}>{t(`categories.${c}`)}</option>
          ))}
        </select>
        <FieldError messages={etat.fieldErrors?.categorie} />
      </div>
      <div>
        <label className={labelClass} htmlFor="message">{t("message")}</label>
        <textarea id="message" name="message" required maxLength={4000} rows={6} className={inputClass} />
        <p className="mt-1 font-sans text-xs text-encre/70">{t("conseil")}</p>
        <FieldError messages={etat.fieldErrors?.message} />
      </div>
      <SubmitButton>{t("envoyer")}</SubmitButton>
    </form>
  );
}

export function ReponseForm({
  action,
}: {
  action: (etat: ActionState, formData: FormData) => Promise<ActionState>;
}) {
  const t = useTranslations("app.assistance");
  const [etat, envoyer] = useActionState(action, initialActionState);
  const formulaire = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (etat.success) formulaire.current?.reset();
  }, [etat]);

  return (
    <form ref={formulaire} action={envoyer} className="space-y-3">
      <Erreur etat={etat} />
      <label className={labelClass} htmlFor="message">{t("votreReponse")}</label>
      <textarea id="message" name="message" required maxLength={4000} rows={5} className={inputClass} />
      <SubmitButton>{t("repondre")}</SubmitButton>
    </form>
  );
}
