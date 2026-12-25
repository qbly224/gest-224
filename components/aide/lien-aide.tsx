"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { CircleHelp } from "lucide-react";

/** Ouvre l'aide sur les articles de l'écran affiché. */
export function LienAide() {
  const t = useTranslations("shell");
  const chemin = usePathname();
  return (
    <Link
      href={chemin.startsWith("/aide") ? "/aide" : `/aide?ecran=${encodeURIComponent(chemin)}`}
      aria-label={t("aideEcran")}
      title={t("aideEcran")}
      className="rounded-sm p-1.5 text-encre hover:bg-encre/10"
    >
      <CircleHelp size={20} />
    </Link>
  );
}
