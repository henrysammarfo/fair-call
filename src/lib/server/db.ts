import 'server-only';
import { neon, type NeonQueryFunction } from '@neondatabase/serverless';
import { env } from './env';

let _sql: NeonQueryFunction<false, false> | null = null;
export function sql() {
  if (!_sql) _sql = neon(env.databaseUrl);
  return _sql;
}
export async function q<T = Record<string, unknown>>(text: string, params: unknown[] = []): Promise<T[]> {
  return (await sql().query(text, params)) as T[];
}
export async function one<T = Record<string, unknown>>(text: string, params: unknown[] = []): Promise<T | null> {
  const rows = await q<T>(text, params);
  return rows[0] ?? null;
}
