import { withUser, ok } from '@/lib/server/api';
import { positions } from '@/lib/server/markets';
export const runtime = 'nodejs';
export const maxDuration = 30;
export async function GET(req: Request) { return withUser(req, async (u) => ok({ positions: await positions(u.id) })); }
