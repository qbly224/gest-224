// Suggestions "coaching" pour le module Sport : règles déterministes sur
// l'historique des séances déjà enregistrées, pas d'appel à un modèle -
// rapide, gratuit, et reproductible.

export type FenetreSportive = {
  minutesParSemaine: number[];
  seancesParSemaine: number[];
};

export function calculerFenetreSportive(
  seances: { date: Date; dureeMinutes: number | null }[],
  nbSemaines: number,
  debutFenetre: Date
): FenetreSportive {
  const minutesParSemaine = Array(nbSemaines).fill(0);
  const seancesParSemaine = Array(nbSemaines).fill(0);
  for (const seance of seances) {
    const joursEcoules = Math.floor(
      (seance.date.getTime() - debutFenetre.getTime()) / (1000 * 60 * 60 * 24)
    );
    const indexSemaine = Math.floor(joursEcoules / 7);
    if (indexSemaine >= 0 && indexSemaine < nbSemaines) {
      minutesParSemaine[indexSemaine] += seance.dureeMinutes ?? 0;
      seancesParSemaine[indexSemaine] += 1;
    }
  }
  return { minutesParSemaine, seancesParSemaine };
}

// Nombre de semaines consécutives, en partant de la plus récente, avec au
// moins une séance - s'arrête à la première semaine vide.
export function calculerStreakSemaines(seancesParSemaine: number[]): number {
  let streak = 0;
  for (let i = seancesParSemaine.length - 1; i >= 0; i--) {
    if (seancesParSemaine[i] > 0) streak++;
    else break;
  }
  return streak;
}

export function moyenneSemainesPrecedentes(valeurs: number[]): number {
  const precedentes = valeurs.slice(0, -1);
  if (precedentes.length === 0) return 0;
  return precedentes.reduce((somme, v) => somme + v, 0) / precedentes.length;
}
