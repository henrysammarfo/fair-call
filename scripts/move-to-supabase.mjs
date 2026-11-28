// Copies every row from the old database to Supabase, keeping ids. Run after migrate.mjs on the new database.
// Usage: FROM_URL=<old> DATABASE_URL=<supabase> node scripts/move-to-supabase.mjs
import postgres from 'postgres';
import { neon } from '@neondatabase/serverless';
const from = neon(process.env.FROM_URL);
const to = postgres(process.env.DATABASE_URL, { prepare: false, max: 1, ssl: 'require' });
const TABLES = ['users', 'sessions', 'markets', 'trades', 'verdicts', 'claims', 'money_moves'];
for (const t of TABLES) {
  const rows = await from.query(`select * from ${t}`);
  let n = 0;
  for (const r of rows) {
    const cols = Object.keys(r);
    const vals = cols.map((c) => (r[c] !== null && typeof r[c] === 'object' && !(r[c] instanceof Date) ? JSON.stringify(r[c]) : r[c]));
    await to.unsafe(`insert into ${t} (${cols.map((c) => `"${c}"`).join(',')}) values (${cols.map((_, i) => `$${i + 1}`).join(',')}) on conflict do nothing`, vals);
    n++;
  }
  console.log(t, n);
}
await to.end();
