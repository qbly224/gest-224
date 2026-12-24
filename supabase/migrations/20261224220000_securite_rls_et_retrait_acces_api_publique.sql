-- Ferme l'API publique de Supabase (PostgREST/GraphQL) sur le schéma public.
-- L'application n'utilise pas cette API : Prisma se connecte avec le rôle
-- postgres (propriétaire des tables, BYPASSRLS) et la sauvegarde avec
-- service_role (BYPASSRLS). Aucune policy n'est donc créée : tout accès
-- anon/authenticated est refusé. Déjà appliquée en production le 2026-12-24.

-- 1. RLS sur toutes les tables de public.
do $$
declare t record;
begin
  for t in select tablename from pg_tables where schemaname = 'public' loop
    execute format('alter table public.%I enable row level security', t.tablename);
  end loop;
end $$;

-- 2. Retrait des droits des rôles publics, pour l'existant et le futur.
revoke all on all tables in schema public from anon, authenticated;
revoke all on all sequences in schema public from anon, authenticated;
alter default privileges for role postgres in schema public revoke all on tables from anon, authenticated;
alter default privileges for role postgres in schema public revoke all on sequences from anon, authenticated;

-- 3. La fonction de sauvegarde ne doit être appelable que par service_role.
revoke execute on function public.lister_tables_public() from public, anon, authenticated;
grant execute on function public.lister_tables_public() to service_role;

-- 4. Toute nouvelle table de public (ex. migration Prisma) reçoit RLS
--    automatiquement.
create or replace function public.activer_rls_nouvelles_tables()
returns event_trigger
language plpgsql
set search_path = pg_catalog
as $$
declare c record;
begin
  for c in
    select * from pg_event_trigger_ddl_commands()
    where command_tag in ('CREATE TABLE', 'CREATE TABLE AS', 'SELECT INTO')
      and schema_name = 'public'
  loop
    execute format('alter table %s enable row level security', c.object_identity);
  end loop;
end $$;

revoke execute on function public.activer_rls_nouvelles_tables() from public, anon, authenticated;

drop event trigger if exists activer_rls_nouvelles_tables;
create event trigger activer_rls_nouvelles_tables
  on ddl_command_end
  when tag in ('CREATE TABLE', 'CREATE TABLE AS', 'SELECT INTO')
  execute function public.activer_rls_nouvelles_tables();
