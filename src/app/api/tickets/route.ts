import { ok, handle } from '@/lib/server/api';
import { listPublic } from '@/lib/server/ticket/read';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export async function GET(req: Request) {
  return handle(async () => {
    const f = new URL(req.url).searchParams.get('filter');
    const filter = f === 'open' || f === 'live' || f === 'done' ? f : 'all';
    return ok({ tickets: await listPublic(filter), at: new Date().toISOString() });
  });
}
