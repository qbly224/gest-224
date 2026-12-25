"use client";

import { useActionState, useState } from "react";
import { useTranslations } from "next-intl";
import { initialActionState, type ActionState } from "@/lib/actions/types";
import { ajouterDocument, modifierDocument, nouvelleVersion, creerPartage, type EtatPartage } from "@/lib/actions/coffre";
import { DUREES_PARTAGE_JOURS, type Coffre } from "@/lib/coffre/commun";
import { TAILLE_PIECE_JOINTE_MAX_OCTETS } from "@/lib/depense-pieces-jointes";
import { FieldError } from "@/components/forms/field-error";
import { SubmitButton } from "@/components/forms/submit-button";
import { inputClass, labelClass, selectClass } from "@/lib/ui";

const namespaceCategories = (coffre: Coffre) => (coffre === "personnel" ? "app.mesDocuments" : "app.documents");

function Erreur({ state }: { state: ActionState }) {
  return state.error ? (
    <p role="alert" className="rounded-sm bg-red-50 px-3 py-2 font-sans text-sm text-red-700">
      {state.error}
    </p>
  ) : null;
}

function ChampFichier() {
  const t = useTranslations("app.coffre");
  return (
    <div>
      <label className={labelClass} htmlFor="fichier">
        {t("fichier")}
      </label>
      <input
        id="fichier"
        type="file"
        name="fichier"
        accept="application/pdf,image/png,image/jpeg,image/webp"
        required
        // Refusé avant l'envoi : au-delà, le serveur coupe la requête.
        onChange={(e) =>
          e.target.setCustomValidity(
            (e.target.files?.[0]?.size ?? 0) > TAILLE_PIECE_JOINTE_MAX_OCTETS ? t("tropLourd") : ""
          )
        }
        className="w-full font-sans text-sm text-encre/85 file:mr-3 file:rounded-sm file:border file:border-encre/30 file:bg-transparent file:px-3 file:py-1.5 file:font-sans file:text-sm file:text-encre hover:file:bg-encre/5"
      />
    </div>
  );
}

function ChampExpiration({ valeur, erreurs }: { valeur?: string; erreurs?: string[] }) {
  const t = useTranslations("app.coffre");
  return (
    <div>
      <label className={labelClass} htmlFor="dateExpiration">
        {t("dateExpiration")}
      </label>
      <input id="dateExpiration" name="dateExpiration" type="date" defaultValue={valeur} className={inputClass} />
      <p className="mt-1 font-sans text-xs text-encre/70">{t("dateExpirationAide")}</p>
      <FieldError messages={erreurs} />
    </div>
  );
}

function ChampsDocument({
  coffre,
  categories,
  valeurs,
  state,
}: {
  coffre: Coffre;
  categories: readonly string[];
  valeurs?: { titre: string; categorie: string; dateExpiration: string };
  state: ActionState;
}) {
  const t = useTranslations(namespaceCategories(coffre));
  const tc = useTranslations("app.coffre");
  return (
    <>
      <div>
        <label className={labelClass} htmlFor="titre">
          {tc("titreChamp")}
        </label>
        <input id="titre" name="titre" required maxLength={200} defaultValue={valeurs?.titre} className={inputClass} />
        <FieldError messages={state.fieldErrors?.titre} />
      </div>
      <div>
        <label className={labelClass} htmlFor="categorie">
          {tc("categorie")}
        </label>
        <select
          id="categorie"
          name="categorie"
          defaultValue={valeurs?.categorie ?? "autre"}
          className={selectClass}
        >
          {categories.map((c) => (
            <option key={c} value={c}>
              {t(`categories.${c}`)}
            </option>
          ))}
        </select>
        <FieldError messages={state.fieldErrors?.categorie} />
      </div>
      <ChampExpiration valeur={valeurs?.dateExpiration} erreurs={state.fieldErrors?.dateExpiration} />
    </>
  );
}

export function AjoutForm({ coffre, categories }: { coffre: Coffre; categories: readonly string[] }) {
  const t = useTranslations("app.coffre");
  const [state, action] = useActionState<ActionState, FormData>(ajouterDocument, initialActionState);
  return (
    <form action={action} className="mt-6 space-y-6">
      <Erreur state={state} />
      <ChampsDocument coffre={coffre} categories={categories} state={state} />
      <ChampFichier />
      <SubmitButton>{t("ajouter")}</SubmitButton>
    </form>
  );
}

export function ModifierForm({
  documentId,
  coffre,
  categories,
  valeurs,
}: {
  documentId: string;
  coffre: Coffre;
  categories: readonly string[];
  valeurs: { titre: string; categorie: string; dateExpiration: string };
}) {
  const t = useTranslations("app.coffre");
  const [state, action] = useActionState<ActionState, FormData>(
    modifierDocument.bind(null, documentId),
    initialActionState
  );
  return (
    <form action={action} className="space-y-4">
      <Erreur state={state} />
      <ChampsDocument coffre={coffre} categories={categories} valeurs={valeurs} state={state} />
      <SubmitButton>{t("enregistrer")}</SubmitButton>
    </form>
  );
}

export function VersionForm({ documentId, dateExpiration }: { documentId: string; dateExpiration: string }) {
  const t = useTranslations("app.coffre");
  const [state, action] = useActionState<ActionState, FormData>(
    nouvelleVersion.bind(null, documentId),
    initialActionState
  );
  return (
    <form action={action} className="space-y-4">
      <Erreur state={state} />
      <ChampFichier />
      <ChampExpiration valeur={dateExpiration} erreurs={state.fieldErrors?.dateExpiration} />
      <SubmitButton>{t("remplacer")}</SubmitButton>
    </form>
  );
}

export function PartageForm({ documentId }: { documentId: string }) {
  const t = useTranslations("app.coffre");
  const [state, action] = useActionState<EtatPartage, FormData>(
    creerPartage.bind(null, documentId),
    initialActionState
  );
  const [copie, setCopie] = useState(false);
  return (
    <form action={action} onSubmit={() => setCopie(false)} className="space-y-3">
      <Erreur state={state} />
      <div className="flex flex-wrap items-end gap-3">
        <div>
          <label className={labelClass} htmlFor="duree">
            {t("duree")}
          </label>
          <select id="duree" name="duree" defaultValue="7" className={selectClass}>
            {DUREES_PARTAGE_JOURS.map((j) => (
              <option key={j} value={j}>
                {t("dureeJours", { jours: j })}
              </option>
            ))}
          </select>
        </div>
        <SubmitButton>{t("creerLien")}</SubmitButton>
      </div>
      {state.lien && (
        <div className="rounded-sm border border-encre/30 bg-surface p-3">
          <label className={labelClass} htmlFor="lien">
            {t("lienPret")}
          </label>
          <input id="lien" readOnly value={state.lien} onFocus={(e) => e.target.select()} className={inputClass} />
          <button
            type="button"
            onClick={() => navigator.clipboard.writeText(state.lien!).then(() => setCopie(true))}
            className="mt-2 rounded-sm border border-encre/30 px-3 py-1.5 font-sans text-sm text-encre hover:bg-encre/5"
          >
            {copie ? t("copie") : t("copier")}
          </button>
        </div>
      )}
    </form>
  );
}
