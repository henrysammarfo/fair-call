import { ok, fail, handle } from '@/lib/server/api';
import { isAdmin } from '@/lib/server/admin';
import { q } from '@/lib/server/db';
import { MIGRATIONS } from '@/lib/server/migrations.gen';
export const runtime = 'nodejs';
export const maxDuration = 60;
// Applies db/*.sql once each, same rules as scripts/migrate.mjs. Operator only.
export async function POST(req: Request) {
  if (!isAdmin(req)) return fail('Not found.', 404);
  return handle(async () => {
    await q('create extension if not exists pgcrypto').catch(() => []);
    await q('create table if not exists schema_migrations (name text primary key, applied_at timestamptz not null default now())');
    const applied: string[] = [];
    for (const [name, text] of MIGRATIONS) {
      if ((await q('select 1 from schema_migrations where name = $1', [name])).length) continue;
      const sql = text.split('\n').filter((l) => !l.trim().startsWith('--')).join('\n');
      for (const stmt of sql.split(/;\s*\n/).map((s) => s.trim().replace(/;$/, '')).filter(Boolean)) await q(stmt);
      await q('insert into schema_migrations(name) values ($1)', [name]);
      applied.push(name);
    }
    const tables = await q<{ t: string; rls: boolean }>(`select c.relname t, c.relrowsecurity rls from pg_class c join pg_namespace n on n.oid = c.relnamespace where n.nspname = 'public' and c.relkind = 'r' order by 1`);
    return ok({ applied, tables });
  });
}
