import type { LucideIcon } from "lucide-react";

type Accent = "personnel" | "entreprise" | "association";

const CLASSES: Record<Accent, string> = {
  personnel: "bg-accentPersonnel-soft text-accentPersonnel",
  entreprise: "bg-accentEntreprise-soft text-accentEntreprise",
  association: "bg-accentAssociation-soft text-accentAssociation",
};

// Icône dans un carré de couleur douce, un ton par univers - garde l'esprit
// sobre d'UniGest (coins `rounded-sm`, pas de pilule) tout en donnant plus
// de repère visuel qu'un simple titre/texte sur les listes de
// fonctionnalités du site public.
export function FeatureIcon({ icon: Icon, accent }: { icon: LucideIcon; accent: Accent }) {
  return (
    <span
      className={`inline-flex h-10 w-10 items-center justify-center rounded-sm ${CLASSES[accent]}`}
    >
      <Icon size={19} strokeWidth={1.75} />
    </span>
  );
}
