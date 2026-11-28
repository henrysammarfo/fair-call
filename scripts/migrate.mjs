// Applies db/*.sql in order, once each. Usage: DATABASE_URL=... node scripts/migrate.mjs
import { neon } from '@neondatabase/serverless';
import fs from 'node:fs';
import path from 'node:path';
const sql = neon(process.env.DATABASE_URL);
await sql.query('create table if not exists schema_migrations (name text primary key, applied_at timestamptz not null default now())');
const dir = path.join(process.cwd(), 'db');
for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.sql')).sort()) {
  const done = await sql.query('select 1 from schema_migrations where name = $1', [f]);
  if (done.length) continue;
  const text = fs.readFileSync(path.join(dir, f), 'utf8');
  for (const stmt of text.split(/;\s*\n/).map((s) => s.trim()).filter(Boolean)) await sql.query(stmt);
  await sql.query('insert into schema_migrations(name) values ($1)', [f]);
  console.log('applied', f);
}
console.log('migrations up to date');
