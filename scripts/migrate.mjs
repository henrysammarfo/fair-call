// Applies db/*.sql in order, once each. Usage: DATABASE_URL=... node scripts/migrate.mjs
// Works with Supabase Postgres (postgres.js, pooler friendly) and with Neon (HTTP driver).
import fs from 'node:fs';
import path from 'node:path';
const url = process.env.DATABASE_URL;
if (!url) throw new Error('DATABASE_URL missing');
let run, end = async () => {};
if (url.includes('neon.tech')) {
  const { neon } = await import('@neondatabase/serverless');
  const sql = neon(url);
  run = (text, params = []) => sql.query(text, params);
} else {
  const postgres = (await import('postgres')).default;
  const sql = postgres(url, { prepare: false, max: 1, ssl: 'require' });
  run = (text, params = []) => sql.unsafe(text, params);
  end = () => sql.end();
}
await run('create extension if not exists pgcrypto').catch(() => {});
await run('create table if not exists schema_migrations (name text primary key, applied_at timestamptz not null default now())');
const dir = path.join(process.cwd(), 'db');
for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.sql')).sort()) {
  const done = await run('select 1 from schema_migrations where name = $1', [f]);
  if (done.length) continue;
  const text = fs.readFileSync(path.join(dir, f), 'utf8').split('\n').filter((l) => !l.trim().startsWith('--')).join('\n');
  for (const stmt of text.split(/;\s*\n/).map((s) => s.trim().replace(/;$/, '')).filter(Boolean)) await run(stmt);
  await run('insert into schema_migrations(name) values ($1)', [f]);
  console.log('applied', f);
}
console.log('migrations up to date');
await end();
