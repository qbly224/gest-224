import { z } from "zod";

/** Jour réel au format AAAA-MM-JJ (le 31 février est refusé). */
export function estUnJour(valeur: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(valeur)) return false;
  const date = new Date(`${valeur}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(valeur);
}

const MESSAGE = "Date invalide (format attendu : AAAA-MM-JJ).";

export const dateRequise = (message: string) =>
  z
    .string()
    .trim()
    .min(1, message)
    .refine((v) => v === "" || estUnJour(v), MESSAGE);

export const dateFacultative = z
  .string()
  .trim()
  .refine((v) => v === "" || estUnJour(v), MESSAGE)
  .optional();
