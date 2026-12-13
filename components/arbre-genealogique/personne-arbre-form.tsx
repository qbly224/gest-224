"use client";

import { useActionState } from "react";
import { useTranslations } from "next-intl";
import type { PersonneArbre } from "@prisma/client";
import { initialActionState, type ActionState } from "@/lib/actions/types";
import { FieldError } from "@/components/forms/field-error";
import { SubmitButton } from "@/components/forms/submit-button";
import { inputClass, labelClass, selectClass } from "@/lib/ui";

type PersonneFormAction = (
  prevState: ActionState,
  formData: FormData
) => Promise<ActionState>;

const SEXES = ["non_precise", "homme", "femme"] as const;

function dateVersChamp(date: Date | null | undefined): string {
  if (!date) return "";
  return date.toISOString().slice(0, 10);
}

export function PersonneArbreForm({
  personne,
  action,
  libelleSoumission,
  conjointsDisponibles,
}: {
  personne?: PersonneArbre;
  action: PersonneFormAction;
  libelleSoumission: string;
  conjointsDisponibles?: { id: string; label: string }[];
}) {
  const t = useTranslations("app.arbreGenealogique");
  const [state, formAction] = useActionState(action, initialActionState);

  return (
    <form action={formAction} className="mt-6 space-y-6" encType="multipart/form-data">
      {state.error && (
        <p className="rounded-sm bg-red-50 px-3 py-2 font-sans text-sm text-red-700">
          {state.error}
        </p>
      )}
      {state.success && (
        <p className="rounded-sm bg-encre/10 px-3 py-2 font-sans text-sm text-encre">
          {t("enregistre")}
        </p>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className={labelClass} htmlFor="prenom">
            {t("prenom")}
          </label>
          <input
            id="prenom"
            name="prenom"
            required
            defaultValue={personne?.prenom ?? ""}
            className={inputClass}
          />
          <FieldError messages={state.fieldErrors?.prenom} />
        </div>
        <div>
          <label className={labelClass} htmlFor="nom">
            {t("nom")}
          </label>
          <input id="nom" name="nom" defaultValue={personne?.nom ?? ""} className={inputClass} />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className={labelClass} htmlFor="sexe">
            {t("sexe")}
          </label>
          <select
            id="sexe"
            name="sexe"
            defaultValue={personne?.sexe ?? "non_precise"}
            className={selectClass}
          >
            {SEXES.map((valeur) => (
              <option key={valeur} value={valeur}>
                {t(`sexes.${valeur}`)}
              </option>
            ))}
          </select>
        </div>
        {conjointsDisponibles && (
          <div>
            <label className={labelClass} htmlFor="autreParentId">
              {t("autreParent")}
            </label>
            <select id="autreParentId" name="autreParentId" defaultValue="" className={selectClass}>
              <option value="">{t("autreParentInconnu")}</option>
              {conjointsDisponibles.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className={labelClass} htmlFor="dateNaissance">
            {t("dateNaissance")}
          </label>
          <input
            id="dateNaissance"
            name="dateNaissance"
            type="date"
            defaultValue={dateVersChamp(personne?.dateNaissance)}
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass} htmlFor="dateDeces">
            {t("dateDeces")}
          </label>
          <input
            id="dateDeces"
            name="dateDeces"
            type="date"
            defaultValue={dateVersChamp(personne?.dateDeces)}
            className={inputClass}
          />
        </div>
      </div>

      <div>
        <label className={labelClass} htmlFor="photo">
          {t("photo")}
        </label>
        {personne?.photoTypeMime && (
          <div className="mb-2 flex items-center gap-3">
            <img
              src={`/api/arbre-genealogique/${personne.id}/photo`}
              alt=""
              className="h-14 w-14 rounded-full border border-encre/15 object-cover"
            />
            <p className="font-sans text-xs text-encre/60">{t("photoActuelle")}</p>
          </div>
        )}
        <input
          id="photo"
          type="file"
          name="photo"
          accept="image/png,image/jpeg,image/webp"
          className="font-sans text-sm text-encre/85 file:mr-3 file:rounded-sm file:border file:border-encre/30 file:bg-transparent file:px-3 file:py-1.5 file:font-sans file:text-sm file:text-encre hover:file:bg-encre/5"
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
          defaultValue={personne?.notes ?? ""}
          className={inputClass}
        />
      </div>

      <SubmitButton>{libelleSoumission}</SubmitButton>
    </form>
  );
}
