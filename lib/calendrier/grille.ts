import "server-only";

export type MoisParam = { annee: number; mois: number };

export function parseMoisParam(valeur: string | undefined): MoisParam {
  if (valeur && /^\d{4}-\d{2}$/.test(valeur)) {
    const [annee, mois] = valeur.split("-").map(Number);
    if (mois >= 1 && mois <= 12) return { annee, mois };
  }
  const maintenant = new Date();
  return { annee: maintenant.getFullYear(), mois: maintenant.getMonth() + 1 };
}

export function formatMoisParam({ annee, mois }: MoisParam): string {
  return `${annee}-${String(mois).padStart(2, "0")}`;
}

export function moisPrecedent({ annee, mois }: MoisParam): MoisParam {
  return mois === 1 ? { annee: annee - 1, mois: 12 } : { annee, mois: mois - 1 };
}

export function moisSuivant({ annee, mois }: MoisParam): MoisParam {
  return mois === 12 ? { annee: annee + 1, mois: 1 } : { annee, mois: mois + 1 };
}

export function formatJourParam(date: Date): string {
  const a = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const j = String(date.getDate()).padStart(2, "0");
  return `${a}-${m}-${j}`;
}

export function parseJourParam(valeur: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(valeur)) return null;
  const [a, m, j] = valeur.split("-").map(Number);
  const d = new Date(a, m - 1, j);
  return Number.isNaN(d.getTime()) ? null : d;
}

/**
 * Grille de 42 jours (6 semaines), lundi en premier, couvrant le mois donné
 * (avec les jours des mois adjacents nécessaires pour compléter les
 * semaines - affichés en grisé par l'appelant).
 */
export function construireGrille({ annee, mois }: MoisParam): Date[] {
  const premierDuMois = new Date(annee, mois - 1, 1);
  // getDay() : 0 = dimanche..6 = samedi -> décalage pour commencer le lundi.
  const decalage = (premierDuMois.getDay() + 6) % 7;
  const debutGrille = new Date(premierDuMois);
  debutGrille.setDate(debutGrille.getDate() - decalage);

  return Array.from({ length: 42 }, (_, i) => {
    const d = new Date(debutGrille);
    d.setDate(d.getDate() + i);
    return d;
  });
}
