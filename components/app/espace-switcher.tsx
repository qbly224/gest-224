"use client";

import { useState } from "react";
import { useActionState } from "react";
import { useTranslations } from "next-intl";
import { ChevronDown, Check, Plus, ArrowLeft } from "lucide-react";
import type { TypeCompte } from "@prisma/client";
import { changerEspace, creerEspaceRapide } from "@/lib/actions/espaces";
import { initialActionState } from "@/lib/actions/types";
import { ACCENT_PAR_UNIVERS, TOUS_LES_TYPES_COMPTE, type EspaceLie } from "@/lib/univers-accent";
import { FieldError } from "@/components/forms/field-error";
import { SubmitButton } from "@/components/forms/submit-button";
import { inputClass, labelClass } from "@/lib/ui";

function QuickCreateForm({ typeCompte, onRetour }: { typeCompte: TypeCompte; onRetour: () => void }) {
  const t = useTranslations("shell.espaceSwitcher");
  const [state, formAction] = useActionState(creerEspaceRapide, initialActionState);

  return (
    <form action={formAction} className="space-y-3 p-3">
      <input type="hidden" name="typeCompte" value={typeCompte} />
      <button
        type="button"
        onClick={onRetour}
        className="flex items-center gap-1 font-sans text-xs text-encre/70 hover:text-encre"
      >
        <ArrowLeft size={13} strokeWidth={1.75} />
        {t("retour")}
      </button>

      {state.error && (
        <p className="rounded-sm bg-red-50 px-2 py-1.5 font-sans text-xs text-red-700">{state.error}</p>
      )}

      <div>
        <label className={labelClass} htmlFor="qc-raisonSociale">
          {typeCompte === "particulier" ? t("nomEspacePersonnel") : t("nomChamp")}
        </label>
        <input id="qc-raisonSociale" name="raisonSociale" required className={inputClass} autoFocus />
        <FieldError messages={state.fieldErrors?.raisonSociale} />
      </div>

      {typeCompte === "entreprise" && (
        <div>
          <label className={labelClass} htmlFor="qc-siret">
            {t("siret")}
          </label>
          <input id="qc-siret" name="siret" maxLength={14} className={`${inputClass} font-mono`} />
          <FieldError messages={state.fieldErrors?.siret} />
        </div>
      )}

      {typeCompte === "association" && (
        <div>
          <label className={labelClass} htmlFor="qc-numeroRna">
            {t("numeroRna")}
          </label>
          <input id="qc-numeroRna" name="numeroRna" maxLength={20} className={`${inputClass} font-mono`} />
        </div>
      )}

      {typeCompte !== "particulier" && (
        <>
          <div>
            <label className={labelClass} htmlFor="qc-adresseLigne1">
              {t("adresse")}
            </label>
            <input id="qc-adresseLigne1" name="adresseLigne1" required className={inputClass} />
            <FieldError messages={state.fieldErrors?.adresseLigne1} />
          </div>
          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className={labelClass} htmlFor="qc-codePostal">
                {t("codePostal")}
              </label>
              <input id="qc-codePostal" name="codePostal" required className={inputClass} />
              <FieldError messages={state.fieldErrors?.codePostal} />
            </div>
            <div className="col-span-2">
              <label className={labelClass} htmlFor="qc-ville">
                {t("ville")}
              </label>
              <input id="qc-ville" name="ville" required className={inputClass} />
              <FieldError messages={state.fieldErrors?.ville} />
            </div>
          </div>
        </>
      )}

      <SubmitButton fullWidth>{t("creer")}</SubmitButton>
    </form>
  );
}

export function EspaceSwitcher({
  raisonSociale,
  typeCompte,
  espaceActuelUserId,
  espaces,
}: {
  raisonSociale: string;
  typeCompte: TypeCompte;
  espaceActuelUserId: string;
  espaces: EspaceLie[];
}) {
  const t = useTranslations("shell.espaceSwitcher");
  const tUnivers = useTranslations("shell");
  const [ouvert, setOuvert] = useState(false);
  const [vueCreation, setVueCreation] = useState<TypeCompte | null>(null);
  const accent = ACCENT_PAR_UNIVERS[typeCompte];

  const typesExistants = new Set(espaces.map((e) => e.typeCompte));
  const typesManquants = TOUS_LES_TYPES_COMPTE.filter((type) => !typesExistants.has(type));
  const autresEspaces = espaces.filter((e) => e.userId !== espaceActuelUserId);

  function fermer() {
    setOuvert(false);
    setVueCreation(null);
  }

  return (
    <div className="relative mt-2">
      <button
        type="button"
        onClick={() => setOuvert((v) => !v)}
        className="flex w-full items-center gap-2 rounded-sm px-1 py-1 text-left hover:bg-encre/5"
        aria-expanded={ouvert}
      >
        <span className={`h-2 w-2 shrink-0 rounded-full ${accent.dot}`} aria-hidden="true" />
        <span className="min-w-0 flex-1">
          <span className="block truncate font-mono text-xs text-encre/75">{raisonSociale}</span>
          <span
            className={`mt-1 inline-block rounded-sm px-2 py-0.5 font-sans text-[11px] font-medium ${accent.badgeBg} ${accent.badgeText}`}
          >
            {tUnivers(`univers.${typeCompte}`)}
          </span>
        </span>
        <ChevronDown size={15} strokeWidth={1.75} className="shrink-0 text-encre/60" />
      </button>

      {ouvert && (
        <>
          <div className="fixed inset-0 z-30" onClick={fermer} aria-hidden="true" />
          <div className="absolute left-0 right-0 top-full z-40 mt-1 max-h-[70vh] overflow-y-auto rounded-sm border border-encre/20 bg-surface shadow-xl">
            {vueCreation ? (
              <QuickCreateForm typeCompte={vueCreation} onRetour={() => setVueCreation(null)} />
            ) : (
              <>
                <div className="p-1.5">
                  <div className="flex items-center gap-2 rounded-sm bg-encre/5 px-2.5 py-2">
                    <Check size={14} strokeWidth={2} className="shrink-0 text-encre" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-sans text-sm text-encre">{raisonSociale}</p>
                      <p className="font-sans text-[11px] text-encre/60">
                        {tUnivers(`univers.${typeCompte}`)}
                      </p>
                    </div>
                  </div>

                  {autresEspaces.map((espace) => {
                    const accentEspace = ACCENT_PAR_UNIVERS[espace.typeCompte];
                    return (
                      <form key={espace.userId} action={changerEspace.bind(null, espace.userId)}>
                        <button
                          type="submit"
                          className="flex w-full items-center gap-2 rounded-sm px-2.5 py-2 text-left hover:bg-encre/5"
                        >
                          <span
                            className={`h-2 w-2 shrink-0 rounded-full ${accentEspace.dot}`}
                            aria-hidden="true"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="truncate font-sans text-sm text-encre">
                              {espace.raisonSociale}
                            </p>
                            <p className="font-sans text-[11px] text-encre/60">
                              {tUnivers(`univers.${espace.typeCompte}`)}
                            </p>
                          </div>
                        </button>
                      </form>
                    );
                  })}
                </div>

                {typesManquants.length > 0 && (
                  <div className="border-t border-encre/10 p-1.5">
                    <p className="px-2.5 py-1 font-sans text-[11px] font-medium uppercase tracking-wide text-encre/50">
                      {t("creerUnEspace")}
                    </p>
                    {typesManquants.map((type) => (
                      <button
                        key={type}
                        type="button"
                        onClick={() => setVueCreation(type)}
                        className="flex w-full items-center gap-2 rounded-sm px-2.5 py-2 text-left font-sans text-sm text-encre/80 hover:bg-encre/5"
                      >
                        <Plus size={14} strokeWidth={1.75} className="shrink-0 text-encre/60" />
                        {t("espaceDeType", { type: tUnivers(`univers.${type}`) })}
                      </button>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        </>
      )}
    </div>
  );
}
