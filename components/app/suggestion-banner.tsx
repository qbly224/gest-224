import { X } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { masquerSuggestion } from "@/lib/actions/suggestions";

/**
 * Enveloppe commune à toutes les cartes de suggestions intelligentes :
 * ajoute un bouton de fermeture qui masque durablement la carte pour ce
 * tenant (cf. docs/referentiel-excellence-fonctionnelle.md, règle
 * "accepter, ignorer ou désactiver"). `cle` identifie la suggestion de
 * façon stable (ex. "sport", "association-dons") ; `className` reprend le
 * style (fond, bordure, padding) que la carte avait avant ce composant.
 */
export async function SuggestionBanner({
  cle,
  masquees,
  className,
  children,
}: {
  cle: string;
  masquees: string[];
  className?: string;
  children: React.ReactNode;
}) {
  if (masquees.includes(cle)) return null;
  const t = await getTranslations("commun");

  return (
    <div className={`relative pr-9 ${className ?? ""}`}>
      {children}
      <form action={masquerSuggestion.bind(null, cle)} className="absolute right-1.5 top-1.5">
        <button
          type="submit"
          aria-label={t("masquerSuggestion")}
          title={t("masquerSuggestion")}
          className="rounded-sm p-1 text-encre/40 hover:bg-encre/10 hover:text-encre/80"
        >
          <X size={14} strokeWidth={1.75} />
        </button>
      </form>
    </div>
  );
}
