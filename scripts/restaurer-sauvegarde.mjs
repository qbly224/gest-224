/**
 * Recharge une sauvegarde JSON (bucket Supabase "backups", cf.
 * supabase/functions/sauvegarde-base) dans une base VIDE déjà au bon schéma.
 *
 * Usage (procédure complète : docs/restauration.md) :
 *   DATABASE_URL=postgresql://... npx prisma migrate deploy
 *   DATABASE_URL=postgresql://... node scripts/restaurer-sauvegarde.mjs fichier.json
 *
 * Tout se passe dans une seule transaction : en cas d'erreur, rien n'est écrit.
 */
import { readFileSync } from "node:fs";
import { PrismaClient } from "@prisma/client";

const fichier = process.argv[2];
if (!fichier) {
  console.error("Usage : node scripts/restaurer-sauvegarde.mjs fichier.json");
  process.exit(1);
}
const { _prisma_migrations: _ignore, ...sauvegarde } = JSON.parse(readFileSync(fichier, "utf8"));
// Colonnes restées en production alors que la migration
// 20261121170000_retire_relances_cotisations les supprime : plus utilisées.
const OBSOLETES = {
  membres: ["relances_activees", "relance_intervalle_jours"],
  cotisations: ["date_echeance", "dernier_rappel_envoye_at"],
};
const prisma = new PrismaClient();
const q = (nom) => `"${nom.replaceAll('"', '""')}"`;

try {
  const colonnes = await prisma.$queryRawUnsafe(
    "select table_name, column_name from information_schema.columns where table_schema = 'public' and table_name <> '_prisma_migrations'"
  );
  const schema = new Map();
  for (const { table_name, column_name } of colonnes) {
    if (!schema.has(table_name)) schema.set(table_name, new Set());
    schema.get(table_name).add(column_name);
  }

  for (const [table, lignes] of Object.entries(sauvegarde)) {
    for (const colonne of OBSOLETES[table] ?? []) {
      if (!schema.get(table)?.has(colonne)) for (const ligne of lignes) delete ligne[colonne];
    }
    if (!schema.has(table)) throw new Error(`Table absente de la base cible : ${table}`);
    for (const colonne of new Set(lignes.flatMap(Object.keys))) {
      if (!schema.get(table).has(colonne)) throw new Error(`Colonne absente : ${table}.${colonne}`);
    }
  }
  for (const table of schema.keys()) {
    const [{ n }] = await prisma.$queryRawUnsafe(`select count(*)::int as n from ${q(table)}`);
    if (n > 0) throw new Error(`La base cible n'est pas vide (${table} : ${n} lignes). Rien n'a été fait.`);
  }

  await prisma.$transaction(
    async (tx) => {
      // Les clés étrangères sont retirées le temps du chargement (certaines
      // tables se référencent en boucle), puis recréées : PostgreSQL vérifie
      // alors l'intégrité de toutes les données rechargées.
      const cles = await tx.$queryRawUnsafe(
        `select conrelid::regclass::text as table, conname as nom, pg_get_constraintdef(oid) as definition
           from pg_constraint where contype = 'f' and connamespace = 'public'::regnamespace`
      );
      for (const c of cles) await tx.$executeRawUnsafe(`alter table ${c.table} drop constraint ${q(c.nom)}`);

      for (const [table, lignes] of Object.entries(sauvegarde)) {
        if (lignes.length === 0) continue;
        const liste = [...new Set(lignes.flatMap(Object.keys))].map(q).join(", ");
        await tx.$executeRawUnsafe(
          `insert into ${q(table)} (${liste}) select ${liste} from json_populate_recordset(null::${q(table)}, $1::json)`,
          JSON.stringify(lignes)
        );
        console.log(`${table} : ${lignes.length}`);
      }

      for (const c of cles) {
        await tx.$executeRawUnsafe(`alter table ${c.table} add constraint ${q(c.nom)} ${c.definition}`);
      }
    },
    { timeout: 10 * 60 * 1000 }
  );
  console.log("Restauration terminée.");
} catch (erreur) {
  console.error(erreur.message);
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}
