import { ok } from '@/lib/server/api';
import { one } from '@/lib/server/db';
import { conn, treasury } from '@/lib/server/chain';
import { USDC_MINT } from '@/lib/tokens';
export const runtime = 'nodejs';
export async function GET() {
  const out: Record<string, unknown> = { app: 'ticket', cluster: process.env.SOLANA_CLUSTER || 'devnet', usdcMint: USDC_MINT };
  try { await one('select 1'); out.db = 'ok'; } catch { out.db = 'down'; }
  try { out.treasurySol = (await conn().getBalance(treasury().publicKey)) / 1e9; } catch { out.chain = 'down'; }
  return ok(out);
}
