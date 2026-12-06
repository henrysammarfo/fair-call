import 'server-only';
import { Connection, Keypair, Transaction, TransactionInstruction, SendTransactionError } from '@solana/web3.js';
import bs58 from 'bs58';
import { env } from './env';

let _conn: Connection | null = null;
export const conn = () => (_conn ??= new Connection(env.rpcUrl, { commitment: 'confirmed' }));

function kpFrom(secret: string): Keypair {
  const s = secret.trim();
  return Keypair.fromSecretKey(s.startsWith('[') ? Uint8Array.from(JSON.parse(s)) : bs58.decode(s));
}
let _t: Keypair | null = null;
/** The Ticket treasury: pays fees and rent, lists tickets, seeds the house side. Devnet only. */
export const treasury = () => (_t ??= kpFrom(env.treasurySecret));

export class ChainError extends Error {
  constructor(public friendly: string, public detail: string) { super(friendly); }
}

/** Plain words for the errors people can actually hit. Everything else is "network busy". */
function friendly(detail: string): string {
  if (/InsufficientFunds|insufficient funds|0x1\b/.test(detail)) return 'You do not have enough practice USDC for that. Get practice money on Account.';
  if (/CommitPhaseClosed|AlreadyLaunched|closed/i.test(detail)) return 'This ticket has closed.';
  if (/blockhash|Blockhash|timed out|429|fetch failed|ECONN/i.test(detail)) return 'The network is busy. Try again in a moment.';
  return 'That did not go through. Nothing was taken. Try again.';
}

/** Treasury pays every network fee. Retries once on a stale blockhash. Returns the signature. */
export async function send(ixs: TransactionInstruction[], signers: Keypair[], feePayer: Keypair = treasury()): Promise<string> {
  const c = conn();
  let lastErr: unknown;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const { blockhash, lastValidBlockHeight } = await c.getLatestBlockhash('confirmed');
      const tx = new Transaction({ feePayer: feePayer.publicKey, blockhash, lastValidBlockHeight }).add(...ixs);
      const uniq = [feePayer, ...signers].filter((k, i, a) => a.findIndex((x) => x.publicKey.equals(k.publicKey)) === i);
      tx.sign(...uniq);
      const sig = await c.sendRawTransaction(tx.serialize(), { skipPreflight: false, maxRetries: 3 });
      const res = await c.confirmTransaction({ signature: sig, blockhash, lastValidBlockHeight }, 'confirmed');
      if (res.value.err) throw new Error('failed on chain: ' + JSON.stringify(res.value.err));
      return sig;
    } catch (e) {
      lastErr = e;
      let detail = e instanceof Error ? e.message : String(e);
      if (e instanceof SendTransactionError) {
        const logs = await e.getLogs(c).catch(() => [] as string[]);
        detail += ' | ' + (logs || []).slice(-6).join(' | ');
      }
      const retryable = /blockhash|Blockhash|block height exceeded|429|fetch failed|ECONNRESET|timed out/i.test(detail);
      if (!retryable || attempt === 2) throw new ChainError(friendly(detail), detail.slice(0, 1500));
      await new Promise((r) => setTimeout(r, 800 * (attempt + 1)));
    }
  }
  throw lastErr;
}
