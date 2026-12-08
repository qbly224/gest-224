import Link from "next/link";
import type { LucideIcon } from "lucide-react";

/**
 * Écran "vide" (première utilisation d'un module) : icône, conseil
 * contextuel, et jusqu'à deux actions (créer / partir d'un modèle).
 * Remplace le pattern "Aucun X pour l'instant" en texte plat.
 */
export function EmptyState({
  icon: Icon,
  titre,
  description,
  actionHref,
  actionLabel,
  accentClassName = "bg-accentPersonnel-soft text-accentPersonnel",
  secondaryActionLabel,
  secondaryActionForm,
}: {
  icon: LucideIcon;
  titre: string;
  description?: string;
  actionHref?: string;
  actionLabel?: string;
  accentClassName?: string;
  secondaryActionLabel?: string;
  secondaryActionForm?: (formData: FormData) => void | Promise<void>;
}) {
  return (
    <div className="mt-8 flex flex-col items-center rounded-sm border border-dashed border-encre/20 px-6 py-12 text-center">
      <div
        className={`flex h-14 w-14 items-center justify-center rounded-full ${accentClassName}`}
      >
        <Icon size={26} strokeWidth={1.5} />
      </div>
      <h2 className="mt-4 font-titre text-lg text-encre">{titre}</h2>
      {description && (
        <p className="mt-1.5 max-w-sm font-sans text-sm text-encre/65">{description}</p>
      )}
      {(actionHref || secondaryActionForm) && (
        <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
          {actionHref && actionLabel && (
            <Link
              href={actionHref}
              className="rounded-sm bg-encre px-4 py-2 font-sans text-sm font-medium text-ivoire hover:bg-encre-light"
            >
              {actionLabel}
            </Link>
          )}
          {secondaryActionForm && secondaryActionLabel && (
            <form action={secondaryActionForm}>
              <button
                type="submit"
                className="rounded-sm border border-encre/30 px-4 py-2 font-sans text-sm text-encre hover:bg-encre/5"
              >
                {secondaryActionLabel}
              </button>
            </form>
          )}
        </div>
      )}
    </div>
  );
}
