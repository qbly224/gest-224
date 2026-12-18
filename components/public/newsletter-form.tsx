"use client";

import { useActionState } from "react";
import { useTranslations } from "next-intl";
import { inscrireNewsletter } from "@/lib/actions/newsletter";
import { initialActionState } from "@/lib/actions/types";

export function NewsletterForm() {
  const t = useTranslations("public.footer");
  const [state, formAction] = useActionState(inscrireNewsletter, initialActionState);

  if (state.success) {
    return <p className="mt-3 font-sans text-sm text-white/80">{t("newsletterMerci")}</p>;
  }

  return (
    <form action={formAction} className="mt-3">
      <div className="flex gap-2">
        <label htmlFor="newsletter-email" className="sr-only">
          {t("newsletterPlaceholder")}
        </label>
        <input
          id="newsletter-email"
          name="email"
          type="email"
          required
          placeholder={t("newsletterPlaceholder")}
          className="min-w-0 flex-1 rounded-sm border border-white/20 bg-white/10 px-3 py-2 font-sans text-sm text-white placeholder:text-white/50 focus:border-white/50 focus:outline-none"
        />
        <button
          type="submit"
          className="shrink-0 rounded-sm bg-accentEntreprise px-3 py-2 font-sans text-sm font-medium text-white hover:bg-accentEntreprise/90"
        >
          {t("newsletterBouton")}
        </button>
      </div>
      {state.error && <p className="mt-2 font-sans text-xs text-red-300">{state.error}</p>}
    </form>
  );
}
