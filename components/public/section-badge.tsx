type Accent = "personnel" | "entreprise" | "association" | "neutre";

const CLASSES: Record<Accent, string> = {
  personnel: "bg-accentPersonnel-soft text-accentPersonnel",
  entreprise: "bg-accentEntreprise-soft text-accentEntreprise",
  association: "bg-accentAssociation-soft text-accentAssociation",
  neutre: "bg-encre/10 text-encre/70",
};

// Petite pastille au-dessus d'un titre de section (inspirée de pages SaaS
// qui annoncent la section avant son titre) - un dégradé par univers pour
// rester cohérent avec les couleurs d'accent déjà utilisées ailleurs dans
// l'app, plutôt qu'une seule couleur de marque générique.
export function SectionBadge({
  children,
  accent = "neutre",
}: {
  children: React.ReactNode;
  accent?: Accent;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-sans text-xs font-medium ${CLASSES[accent]}`}
    >
      <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-current" />
      {children}
    </span>
  );
}
