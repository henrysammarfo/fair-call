import { withUser, ok, fail } from '@/lib/server/api';
import { draftRuleCard } from '@/lib/server/ai';
export const runtime = 'nodejs';
export const maxDuration = 60;
export async function POST(req: Request) {
  return withUser(req, async () => {
    const b = await req.json().catch(() => null);
    const question = String(b?.question ?? '').trim();
    const deadline = new Date(String(b?.deadline ?? ''));
    if (question.length < 8) return fail('Write a bit more. A good question has a clear yes or no answer.');
    if (question.length > 300) return fail('Keep the question under 300 characters.');
    if (Number.isNaN(deadline.getTime())) return fail('Pick a deadline.');
    return ok({ card: await draftRuleCard(question, deadline.toISOString()) });
  }, { write: true });
}
