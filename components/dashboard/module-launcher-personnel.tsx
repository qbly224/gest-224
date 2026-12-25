import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { estMisEnAvant } from "@/lib/profils";
import {
  CalendarRange,
  ListChecks,
  StickyNote,
  Target,
  Wallet,
  FileArchive,
  Car,
  Home,
  Plane,
  ShoppingBag,
  Briefcase,
  Dumbbell,
  BookOpen,
  HeartPulse,
  Users,
  Zap,
  LineChart,
  ScrollText,
  Shirt,
  Sprout,
  TreeDeciduous,
  type LucideIcon,
} from "lucide-react";

// Même icône par module que la barre latérale (cf. LIENS_PARTICULIER dans
// components/app/sidebar-nav.tsx) : garder cette correspondance évite qu'un
// même module soit représenté par deux pictogrammes différents selon l'écran.
const MODULES: { href: string; cle: string; Icon: LucideIcon }[] = [
  { href: "/calendrier", cle: "calendrier", Icon: CalendarRange },
  { href: "/taches", cle: "taches", Icon: ListChecks },
  { href: "/depenses", cle: "finances", Icon: Wallet },
  { href: "/notes", cle: "notes", Icon: StickyNote },
  { href: "/objectifs", cle: "objectifs", Icon: Target },
  { href: "/mes-documents", cle: "mesDocuments", Icon: FileArchive },
  { href: "/vehicules", cle: "vehicules", Icon: Car },
  { href: "/logements", cle: "logements", Icon: Home },
  { href: "/voyages", cle: "voyages", Icon: Plane },
  { href: "/achats", cle: "achats", Icon: ShoppingBag },
  { href: "/carriere", cle: "carriere", Icon: Briefcase },
  { href: "/sport", cle: "sport", Icon: Dumbbell },
  { href: "/culture", cle: "culture", Icon: BookOpen },
  { href: "/sante", cle: "sante", Icon: HeartPulse },
  { href: "/contacts", cle: "contacts", Icon: Users },
  { href: "/automatisations", cle: "automatisations", Icon: Zap },
  { href: "/patrimoine", cle: "patrimoine", Icon: LineChart },
  { href: "/succession", cle: "succession", Icon: ScrollText },
  { href: "/garde-robe", cle: "gardeRobe", Icon: Shirt },
  { href: "/jardinage", cle: "jardinage", Icon: Sprout },
  { href: "/arbre-genealogique", cle: "arbreGenealogique", Icon: TreeDeciduous },
];

// Palette purement décorative pour ce lanceur (hub d'accueil ludique) :
// volontairement plus variée que l'accent unique "Deep Indigo" du reste de
// l'univers Personnel, pour retrouver la lisibilité "une couleur par
// module" d'un lanceur d'applications familial, sans copier d'illustration.
const PALETTE = [
  { tuile: "bg-emerald-50 border-emerald-100 hover:border-emerald-300", icone: "bg-emerald-100 text-emerald-700" },
  { tuile: "bg-sky-50 border-sky-100 hover:border-sky-300", icone: "bg-sky-100 text-sky-700" },
  { tuile: "bg-rose-50 border-rose-100 hover:border-rose-300", icone: "bg-rose-100 text-rose-700" },
  { tuile: "bg-amber-50 border-amber-100 hover:border-amber-300", icone: "bg-amber-100 text-amber-700" },
  { tuile: "bg-violet-50 border-violet-100 hover:border-violet-300", icone: "bg-violet-100 text-violet-700" },
  { tuile: "bg-orange-50 border-orange-100 hover:border-orange-300", icone: "bg-orange-100 text-orange-700" },
  { tuile: "bg-teal-50 border-teal-100 hover:border-teal-300", icone: "bg-teal-100 text-teal-700" },
] as const;

export async function ModuleLauncherPersonnel({ profil }: { profil: string | null }) {
  const t = await getTranslations("shell.nav");

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
      {MODULES.filter((m) => estMisEnAvant("particulier", profil, m.href)).map(({ href, cle, Icon }, index) => {
        const couleurs = PALETTE[index % PALETTE.length];
        return (
          <Link
            key={href}
            href={href}
            style={{ animationDelay: `${Math.min(index, 10) * 30}ms` }}
            className={`tuile-apparition group flex flex-col items-center gap-2 rounded-sm border p-4 text-center transition-all duration-200 ease-out hover:-translate-y-0.5 hover:shadow-md ${couleurs.tuile}`}
          >
            <span
              className={`flex h-11 w-11 items-center justify-center rounded-full transition-transform duration-200 ease-out group-hover:scale-110 ${couleurs.icone}`}
            >
              <Icon size={20} strokeWidth={1.75} />
            </span>
            <span className="font-sans text-xs font-medium text-encre/85">{t(cle)}</span>
          </Link>
        );
      })}
    </div>
  );
}
