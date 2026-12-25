// Les règles de prévision, sans accès à la base. Volontairement simples et
// prudentes : chaque signal doit pouvoir s'expliquer avec ses chiffres.
import { jourDe } from "@/lib/jour";

const PAIEMENTS_MIN = 2;
const RETARD_MIN_JOURS = 5;
const DEPENSES_MIN = 3;
const PART_PERIODE_MIN = 0.2;
const MARGE_DEPASSEMENT = 1.1;

/** Retard moyen d'un client sur ses factures déjà payées, s'il est net. */
export function retardHabituel(
  payees: { dateEcheance: Date; payeAt: Date }[]
): { factures: number; jours: number } | null {
  if (payees.length < PAIEMENTS_MIN) return null;
  const jour = (d: Date) => Date.parse(`${jourDe(d)}T00:00:00Z`) / 86_400_000;
  const total = payees.reduce((s, f) => s + (jour(f.payeAt) - jour(f.dateEcheance)), 0);
  const jours = Math.round(total / payees.length);
  return jours >= RETARD_MIN_JOURS ? { factures: payees.length, jours } : null;
}

/** Les jours qui cumulent au moins `seuil` éléments, dans l'ordre. */
export function joursCharges(jours: string[], seuil: number): { jour: string; nombre: number }[] {
  const compte = new Map<string, number>();
  for (const j of jours) compte.set(j, (compte.get(j) ?? 0) + 1);
  return [...compte]
    .filter(([, nombre]) => nombre >= seuil)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([jour, nombre]) => ({ jour, nombre }));
}

/**
 * Montant atteint en fin de période au rythme actuel, si cela dépasse le
 * budget alors qu'il ne l'est pas encore. Une dépense isolée (loyer,
 * assurance) ne fait pas un rythme : il en faut au moins trois.
 */
export function depassementProbable(montants: number[], budget: number, partEcoulee: number): number | null {
  const total = montants.reduce((s, m) => s + m, 0);
  if (montants.length < DEPENSES_MIN || partEcoulee < PART_PERIODE_MIN) return null;
  if (budget <= 0 || total >= budget) return null;
  const prevu = total / partEcoulee;
  return prevu > budget * MARGE_DEPASSEMENT ? Math.round(prevu) : null;
}
