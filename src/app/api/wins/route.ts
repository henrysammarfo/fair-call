import { withUser, ok } from '@/lib/server/api';
import { unseenWins } from '@/lib/server/wins';
export const runtime = 'nodejs';
export const maxDuration = 30;
// Wins and refunds this person has not been shown yet. Tracked in the database, so it works on any device.
export async function GET(req: Request) { return withUser(req, async (u) => ok({ wins: await unseenWins(u.id) })); }
