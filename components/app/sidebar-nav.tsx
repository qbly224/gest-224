"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import {
  LayoutDashboard,
  Search,
  FileText,
  ShoppingCart,
  Truck,
  Receipt,
  CreditCard,
  Undo2,
  Wallet,
  BarChart3,
  Users,
  Package,
  Building2,
  Star,
  ShieldCheck,
  LogOut,
  Repeat,
  HardHat,
  FolderOpen,
  ChevronDown,
  HandCoins,
  CalendarDays,
  Gift,
  PiggyBank,
  UserCog,
  Megaphone,
  Archive,
  ListChecks,
  CalendarRange,
  StickyNote,
  Target,
  FileArchive,
  Car,
  Home,
  Plane,
  ShoppingBag,
  Briefcase,
  Dumbbell,
  BookOpen,
  HeartPulse,
  Zap,
  LineChart,
  ScrollText,
  Shirt,
  Sprout,
} from "lucide-react";
import type { TypeCompte, RoleUtilisateur } from "@prisma/client";
import { signOut } from "@/lib/actions/auth";
import { LocaleSwitcher } from "@/components/app/locale-switcher";
import { peutAcceder, type DomaineAcces } from "@/lib/permissions-shared";

const DOCUMENT_LINKS = [
  { href: "/devis", cle: "devis", Icon: FileText },
  { href: "/bons-commande", cle: "bonsCommande", Icon: ShoppingCart },
  { href: "/bons-livraison", cle: "bonsLivraison", Icon: Truck },
  { href: "/factures", cle: "factures", Icon: Receipt },
  { href: "/factures-acompte", cle: "acomptes", Icon: CreditCard },
  { href: "/avoirs", cle: "avoirs", Icon: Undo2 },
  { href: "/factures-recurrentes", cle: "facturesRecurrentes", Icon: Repeat },
] as const;

const AVANT_DOCUMENTS = [
  { href: "/tableau-de-bord", cle: "tableauDeBord", Icon: LayoutDashboard },
  { href: "/chantiers", cle: "chantiers", Icon: HardHat },
] as const;

const APRES_DOCUMENTS = [
  { href: "/clients", cle: "clients", Icon: Users },
  { href: "/depenses", cle: "depenses", Icon: Wallet },
  { href: "/catalogue", cle: "catalogue", Icon: Package },
  { href: "/rapport", cle: "rapport", Icon: BarChart3 },
  { href: "/entreprise", cle: "entreprise", Icon: Building2 },
  { href: "/abonnement", cle: "abonnement", Icon: Star },
] as const;

// Un compte association ne gère ni chaîne documentaire commerciale (devis
// à facture), ni catalogue, ni chantiers : ces concepts n'ont pas
// d'équivalent dans le fonctionnement d'une association (cf.
// prisma/schema.prisma, modèles Membre/Cotisation/Reunion).
const LIENS_ASSOCIATION: readonly {
  href: string;
  cle: string;
  Icon: typeof LayoutDashboard;
  domaine?: DomaineAcces;
}[] = [
  { href: "/tableau-de-bord", cle: "tableauDeBord", Icon: LayoutDashboard },
  { href: "/membres", cle: "membres", Icon: Users, domaine: "membres" },
  { href: "/cotisations", cle: "cotisations", Icon: HandCoins, domaine: "cotisations" },
  { href: "/reunions", cle: "reunions", Icon: CalendarDays, domaine: "reunions" },
  { href: "/annonces", cle: "annonces", Icon: Megaphone, domaine: "annonces" },
  { href: "/documents", cle: "documents", Icon: Archive, domaine: "documents" },
  { href: "/depenses", cle: "depenses", Icon: Wallet, domaine: "depenses" },
  { href: "/dons", cle: "dons", Icon: Gift, domaine: "dons" },
  { href: "/budget", cle: "budget", Icon: PiggyBank, domaine: "budget" },
  { href: "/rapport", cle: "rapport", Icon: BarChart3, domaine: "rapport" },
  { href: "/entreprise", cle: "association", Icon: Building2, domaine: "entreprise" },
  { href: "/abonnement", cle: "abonnement", Icon: Star, domaine: "abonnement" },
  { href: "/equipe", cle: "equipe", Icon: UserCog, domaine: "equipe" },
];

// Espace de gestion de vie personnelle : premier lot (tâches), les autres
// modules du cahier des charges (calendrier, notes, objectifs...) viennent
// s'ajouter ici au fur et à mesure - toujours gratuit, jamais de lien vers
// /abonnement (cf. lib/plans.ts : limitesEffectives).
const LIENS_PARTICULIER = [
  { href: "/tableau-de-bord", cle: "tableauDeBord", Icon: LayoutDashboard },
  { href: "/calendrier", cle: "calendrier", Icon: CalendarRange },
  { href: "/taches", cle: "taches", Icon: ListChecks },
  { href: "/notes", cle: "notes", Icon: StickyNote },
  { href: "/objectifs", cle: "objectifs", Icon: Target },
  { href: "/depenses", cle: "finances", Icon: Wallet },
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
  { href: "/entreprise", cle: "monEspace", Icon: Building2 },
] as const;

// Couleur d'accent par univers (cf. Document 03, §3.2) : simple repère
// d'identification du contexte actif, jamais utilisée pour recolorer
// l'ensemble d'une page (cf. §3.3, "règle de cohérence").
const ACCENT_PAR_UNIVERS: Record<TypeCompte, { dot: string; badgeBg: string; badgeText: string }> = {
  particulier: {
    dot: "bg-accentPersonnel",
    badgeBg: "bg-accentPersonnel-soft",
    badgeText: "text-accentPersonnel",
  },
  entreprise: {
    dot: "bg-accentEntreprise",
    badgeBg: "bg-accentEntreprise-soft",
    badgeText: "text-accentEntreprise",
  },
  association: {
    dot: "bg-accentAssociation",
    badgeBg: "bg-accentAssociation-soft",
    badgeText: "text-accentAssociation",
  },
};

export function SidebarNav({
  raisonSociale,
  typeCompte,
  role,
  estAdminPlateforme,
  onNavigate,
}: {
  raisonSociale: string;
  typeCompte: TypeCompte;
  role: RoleUtilisateur;
  estAdminPlateforme: boolean;
  onNavigate?: () => void;
}) {
  const t = useTranslations("shell");
  const pathname = usePathname();

  const surUnDocument = DOCUMENT_LINKS.some((l) => pathname.startsWith(l.href));
  const [documentsOuvert, setDocumentsOuvert] = useState(surUnDocument);
  const accent = ACCENT_PAR_UNIVERS[typeCompte];

  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-encre/15 px-5 py-5">
        <div className="flex items-center gap-2">
          <span className={`h-2 w-2 shrink-0 rounded-full ${accent.dot}`} aria-hidden="true" />
          <span className="font-titre text-lg text-encre">UniGest</span>
        </div>
        <p className="mt-0.5 truncate font-mono text-xs text-encre/75">{raisonSociale}</p>
        <span
          className={`mt-2 inline-block rounded-sm px-2 py-0.5 font-sans text-[11px] font-medium ${accent.badgeBg} ${accent.badgeText}`}
        >
          {t(`univers.${typeCompte}`)}
        </span>
      </div>

      <form action="/recherche" className="border-b border-encre/15 px-3 py-3">
        <label className="relative block">
          <Search
            size={15}
            strokeWidth={1.75}
            className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-encre/70"
          />
          <input
            type="search"
            name="q"
            placeholder={t("rechercher")}
            className="w-full rounded-sm border border-encre/20 bg-white/60 py-1.5 pl-8 pr-2 font-sans text-sm text-encre placeholder:text-encre/70 focus:border-encre focus:outline-none"
          />
        </label>
      </form>

      <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 py-4">
        {typeCompte === "association" ? (
          LIENS_ASSOCIATION.filter(
            (l) => l.cle === "equipe" ? role === "owner" : !l.domaine || peutAcceder(role, l.domaine)
          ).map(
            ({ href, cle, Icon }) => (
              <Link
                key={href}
                href={href}
                onClick={onNavigate}
                className="flex items-center gap-3 rounded-sm px-3 py-2 font-sans text-sm text-encre/80 hover:bg-encre/10 hover:text-encre"
              >
                <Icon size={17} strokeWidth={1.75} className="shrink-0 text-encre/75" />
                {t(`nav.${cle}`)}
              </Link>
            )
          )
        ) : typeCompte === "particulier" ? (
          LIENS_PARTICULIER.map(({ href, cle, Icon }) => (
            <Link
              key={href}
              href={href}
              onClick={onNavigate}
              className="flex items-center gap-3 rounded-sm px-3 py-2 font-sans text-sm text-encre/80 hover:bg-encre/10 hover:text-encre"
            >
              <Icon size={17} strokeWidth={1.75} className="shrink-0 text-encre/75" />
              {t(`nav.${cle}`)}
            </Link>
          ))
        ) : (
          <>
            {AVANT_DOCUMENTS.map(({ href, cle, Icon }) => (
              <Link
                key={href}
                href={href}
                onClick={onNavigate}
                className="flex items-center gap-3 rounded-sm px-3 py-2 font-sans text-sm text-encre/80 hover:bg-encre/10 hover:text-encre"
              >
                <Icon size={17} strokeWidth={1.75} className="shrink-0 text-encre/75" />
                {t(`nav.${cle}`)}
              </Link>
            ))}

            <button
              type="button"
              onClick={() => setDocumentsOuvert((v) => !v)}
              aria-expanded={documentsOuvert}
              className={`flex w-full items-center gap-3 rounded-sm px-3 py-2 font-sans text-sm hover:bg-encre/10 ${
                surUnDocument ? "font-medium text-encre" : "text-encre/80 hover:text-encre"
              }`}
            >
              <FolderOpen size={17} strokeWidth={1.75} className="shrink-0 text-encre/75" />
              <span className="flex-1 text-left">{t("nav.documents")}</span>
              <ChevronDown
                size={15}
                strokeWidth={1.75}
                className={`shrink-0 text-encre/70 transition-transform ${documentsOuvert ? "rotate-180" : ""}`}
              />
            </button>
            {documentsOuvert && (
              <div className="ml-4 space-y-0.5 border-l border-encre/15 pl-3">
                {DOCUMENT_LINKS.map(({ href, cle, Icon }) => (
                  <Link
                    key={href}
                    href={href}
                    onClick={onNavigate}
                    className="flex items-center gap-3 rounded-sm px-3 py-1.5 font-sans text-sm text-encre/80 hover:bg-encre/10 hover:text-encre"
                  >
                    <Icon size={16} strokeWidth={1.75} className="shrink-0 text-encre/75" />
                    {t(`nav.${cle}`)}
                  </Link>
                ))}
              </div>
            )}

            {APRES_DOCUMENTS.map(({ href, cle, Icon }) => (
              <Link
                key={href}
                href={href}
                onClick={onNavigate}
                className="flex items-center gap-3 rounded-sm px-3 py-2 font-sans text-sm text-encre/80 hover:bg-encre/10 hover:text-encre"
              >
                <Icon size={17} strokeWidth={1.75} className="shrink-0 text-encre/75" />
                {t(`nav.${cle}`)}
              </Link>
            ))}
            {role === "owner" && (
              <Link
                href="/equipe"
                onClick={onNavigate}
                className="flex items-center gap-3 rounded-sm px-3 py-2 font-sans text-sm text-encre/80 hover:bg-encre/10 hover:text-encre"
              >
                <UserCog size={17} strokeWidth={1.75} className="shrink-0 text-encre/75" />
                {t("nav.equipe")}
              </Link>
            )}
          </>
        )}

        {estAdminPlateforme && (
          <Link
            href="/admin"
            onClick={onNavigate}
            className="flex items-center gap-3 rounded-sm px-3 py-2 font-sans text-sm font-medium text-encre hover:bg-encre/10"
          >
            <ShieldCheck size={17} strokeWidth={1.75} className="shrink-0 text-encre" />
            {t("admin")}
          </Link>
        )}
      </nav>

      <div className="flex items-center justify-between border-t border-encre/15 px-5 py-3">
        <LocaleSwitcher />
      </div>

      <form action={signOut} className="border-t border-encre/15 px-3 py-4">
        <button
          type="submit"
          className="flex w-full items-center gap-3 rounded-sm px-3 py-2 font-sans text-sm text-encre/80 hover:bg-encre/10 hover:text-encre"
        >
          <LogOut size={17} strokeWidth={1.75} className="shrink-0 text-encre/75" />
          {t("deconnexion")}
        </button>
      </form>
    </div>
  );
}
