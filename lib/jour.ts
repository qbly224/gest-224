// Jours calendaires au fuseau de la France, comparables en texte (YYYY-MM-DD).
const format = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Paris" });

export function jourDe(date: Date): string {
  return format.format(date);
}

/**
 * Jour d'une date avec heure saisie dans un formulaire (réunion, événement,
 * rendez-vous) : elle est enregistrée telle quelle en UTC, la convertir à
 * l'heure de Paris la décalerait.
 */
export function jourSaisi(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function decalerJour(jour: string, nombre: number): string {
  const date = new Date(`${jour}T12:00:00Z`);
  date.setUTCDate(date.getUTCDate() + nombre);
  return date.toISOString().slice(0, 10);
}
