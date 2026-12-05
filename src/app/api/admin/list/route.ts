import { ok, fail, handle } from '@/lib/server/api';
import { isAdmin } from '@/lib/server/admin';
import { listInventory } from '@/lib/server/ticket/inventory';
export const runtime = 'nodejs';
export const maxDuration = 300;
export async function POST(req: Request) {
  if (!isAdmin(req)) return fail('Not found.', 404);
  return handle(async () => { const b = await req.json().catch(() => ({})); return ok(await listInventory(Array.isArray(b?.only) ? b.only : null)); });
}
