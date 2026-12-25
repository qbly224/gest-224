"use client";

import { useActionState, useState } from "react";
import { useTranslations } from "next-intl";
import { creerCle, creerWebhook, type EtatCle } from "@/lib/actions/integrations";
import { initialActionState } from "@/lib/actions/types";
import { FieldError } from "@/components/forms/field-error";
import { SubmitButton } from "@/components/forms/submit-button";
import { inputClass, labelClass, selectClass } from "@/lib/ui";

function Erreur({ message }: { message?: string }) {
  return message ? (
    <p role="alert" className="rounded-sm bg-red-50 px-3 py-2 font-sans text-sm text-red-700">
      {message}
    </p>
  ) : null;
}

/** Valeur secrète à copier : masquée tant qu'on ne la demande pas, sauf `visible`. */
export function Secret({ id, libelle, valeur, visible = false }: { id: string; libelle: string; valeur: string; visible?: boolean }) {
  const t = useTranslations("app.integrations");
  const [montre, setMontre] = useState(visible);
  const [copie, setCopie] = useState(false);
  const bouton = "rounded-sm border border-encre/30 px-3 py-1.5 font-sans text-sm text-encre hover:bg-encre/5";
  return (
    <div>
      <label className={labelClass} htmlFor={id}>
        {libelle}
      </label>
      <input
        id={id}
        readOnly
        type={montre ? "text" : "password"}
        autoComplete="off"
        value={valeur}
        onFocus={(e) => e.target.select()}
        className={`${inputClass} font-mono`}
      />
      <div className="mt-2 flex flex-wrap gap-2">
        {!visible && (
          <button type="button" className={bouton} onClick={() => setMontre(!montre)}>
            {montre ? t("masquer") : t("afficher")}
          </button>
        )}
        <button
          type="button"
          className={bouton}
          onClick={() => navigator.clipboard.writeText(valeur).then(() => setCopie(true))}
        >
          {copie ? t("copie") : t("copier")}
        </button>
      </div>
    </div>
  );
}

export function FormulaireCle() {
  const t = useTranslations("app.integrations");
  const [state, action] = useActionState<EtatCle, FormData>(creerCle, initialActionState);
  return (
    <div className="space-y-4">
      {state.cle && (
        <div role="status" className="rounded-sm border border-encre/30 bg-encre/5 p-4">
          <p className="mb-3 font-sans text-sm text-encre">{t("cleUneFois")}</p>
          <Secret key={state.cle} id="cle-creee" libelle={t("cleCreee")} valeur={state.cle} visible />
        </div>
      )}
      <form action={action} className="grid gap-4 sm:grid-cols-[1fr_1fr_auto] sm:items-start">
        <div>
          <label className={labelClass} htmlFor="nom">
            {t("nom")}
          </label>
          <input id="nom" name="nom" maxLength={80} required placeholder={t("nomExemple")} className={inputClass} />
          <FieldError messages={state.fieldErrors?.nom} />
        </div>
        <div>
          <label className={labelClass} htmlFor="droits">
            {t("droits")}
          </label>
          <select id="droits" name="droits" defaultValue="lecture" className={selectClass}>
            <option value="lecture">{t("lecture")}</option>
            <option value="ecriture">{t("ecriture")}</option>
          </select>
        </div>
        <div className="sm:pt-5">
          <SubmitButton>{t("creerCle")}</SubmitButton>
        </div>
        <div className="sm:col-span-3">
          <Erreur message={state.error} />
        </div>
      </form>
    </div>
  );
}

export function FormulaireWebhook({ evenements }: { evenements: { nom: string; libelle: string }[] }) {
  const t = useTranslations("app.integrations");
  const [state, action] = useActionState(creerWebhook, initialActionState);
  const [url, setUrl] = useState("");
  const [choisis, setChoisis] = useState<string[]>([]);
  return (
    <form action={action} className="space-y-4">
      <Erreur message={state.error} />
      <div>
        <label className={labelClass} htmlFor="url">
          {t("url")}
        </label>
        <input
          id="url"
          name="url"
          type="url"
          required
          maxLength={500}
          placeholder="https://"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          className={inputClass}
        />
        <p className="mt-1 font-sans text-xs text-encre/70">{t("urlAide")}</p>
        <FieldError messages={state.fieldErrors?.url} />
      </div>
      <fieldset>
        <legend className={labelClass}>{t("evenements")}</legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {evenements.map((e) => (
            <label key={e.nom} className="flex items-start gap-2 font-sans text-sm text-encre/85">
              <input
                type="checkbox"
                name="evenements"
                value={e.nom}
                checked={choisis.includes(e.nom)}
                onChange={() =>
                  setChoisis((c) => (c.includes(e.nom) ? c.filter((x) => x !== e.nom) : [...c, e.nom]))
                }
                className="mt-0.5 h-4 w-4 accent-encre"
              />
              {e.libelle}
            </label>
          ))}
        </div>
        <FieldError messages={state.fieldErrors?.evenements} />
      </fieldset>
      <SubmitButton>{t("creerWebhook")}</SubmitButton>
    </form>
  );
}
