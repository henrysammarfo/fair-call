import 'server-only';
import postgres from 'postgres';
import { neon } from '@neondatabase/serverless';
import { env } from './env';

// Main database: Supabase Postgres through its connection pooler (transaction mode, so no prepared statements).
// The same code also runs on any plain Postgres. A Neon URL still works through Neon's HTTPS driver (fallback only).
type Runner = (text: string, params: unknown[]) => Promise<Record<string, unknown>[]>;
let run: Runner | null = null;

function runner(): Runner {
  if (run) return run;
  const url = env.databaseUrl;
  if (/neon\.tech/.test(url)) {
    const n = neon(url);
    run = (t, p) => n.query(t, p) as Promise<Record<string, unknown>[]>;
  } else {
    const g = globalThis as unknown as { __fcPg?: ReturnType<typeof postgres> };
    g.__fcPg ??= postgres(url, { prepare: false, max: 3, idle_timeout: 20, connect_timeout: 10, ssl: /localhost|127\.0\.0\.1/.test(url) ? false : 'require' });
    const pg = g.__fcPg;
    run = async (t, p) => [...(await pg.unsafe(t, p as postgres.ParameterOrJSON<never>[]))] as Record<string, unknown>[];
  }
  return run;
}

export async function q<T = Record<string, unknown>>(text: string, params: unknown[] = []): Promise<T[]> {
  return (await runner()(text, params)) as T[];
}
export async function one<T = Record<string, unknown>>(text: string, params: unknown[] = []): Promise<T | null> {
  const rows = await q<T>(text, params);
  return rows[0] ?? null;
}
