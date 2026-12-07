import type { MoisDepense } from "@/lib/comptabilite/agregats-personnels";
import { formatEuros as formatEurosLocale } from "@/lib/format";
import { obtenirLocale } from "@/i18n/request";

const COULEUR_DEPENSES = "#3446A5";

/**
 * Graphique en barres (une seule série, dépenses par mois) pour l'espace
 * Particulier - contrairement à GraphiqueMensuel (cf.
 * components/dashboard/graphique-mensuel.tsx), aucune notion de "recettes"
 * n'existe côté Particulier (pas de document commercial, donc pas de ligne
 * Recette) : afficher une seconde série à zéro serait trompeur.
 */
export async function GraphiqueDepensesPersonnelles({ mois }: { mois: MoisDepense[] }) {
  const locale = await obtenirLocale();
  const formatEuros = (n: number) => formatEurosLocale(n, locale);
  const formatCompact = (n: number) =>
    new Intl.NumberFormat(locale === "en" ? "en-US" : "fr-FR", {
      notation: "compact",
      compactDisplay: "short",
    }).format(n);

  const largeurGroupe = 56;
  const largeurBarre = 28;
  const hauteurZone = 120;
  const margeBas = 24;
  const largeur = mois.length * largeurGroupe;
  const hauteur = hauteurZone + margeBas;

  const maxValeur = Math.max(1, ...mois.map((m) => m.montant));
  const echelle = (v: number) => (v / maxValeur) * (hauteurZone - 8);

  return (
    <svg
      viewBox={`0 0 ${largeur} ${hauteur}`}
      width="100%"
      height={hauteur}
      className="overflow-visible"
      role="img"
      aria-label="Dépenses par mois"
    >
      <line
        x1={0}
        y1={hauteurZone}
        x2={largeur}
        y2={hauteurZone}
        stroke="#17233b"
        strokeOpacity={0.2}
        strokeWidth={1}
      />
      {mois.map((m, i) => {
        const xGroupe = i * largeurGroupe + (largeurGroupe - largeurBarre) / 2;
        const h = echelle(m.montant);
        return (
          <g key={m.mois}>
            <rect
              x={xGroupe}
              y={hauteurZone - h}
              width={largeurBarre}
              height={h}
              rx={4}
              fill={COULEUR_DEPENSES}
              opacity={i === mois.length - 1 ? 1 : 0.65}
            >
              <title>{`${m.label} : ${formatEuros(m.montant)}`}</title>
            </rect>
            <text
              x={i * largeurGroupe + largeurGroupe / 2}
              y={hauteurZone + 16}
              textAnchor="middle"
              className="fill-encre/60"
              fontSize={9}
              fontFamily="var(--font-inter), sans-serif"
            >
              {m.label.slice(0, 3)}
            </text>
          </g>
        );
      })}
      <text
        x={0}
        y={10}
        className="fill-encre/40"
        fontSize={9}
        fontFamily="var(--font-ibm-plex-mono), monospace"
      >
        {formatCompact(maxValeur)}
      </text>
    </svg>
  );
}
