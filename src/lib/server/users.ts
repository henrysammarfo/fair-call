import 'server-only';
import { Keypair, PublicKey } from '@solana/web3.js';
import { q, one } from './db';
import { seal, open } from './crypto';
import { fundFromTreasury, MICRO } from './chain';
import type { PollarVerified } from './pollar';

export const WELCOME_USD = 2;

function walletsFrom(v: PollarVerified, hint?: string | null) {
  const out: { solana: string | null; stellar: string | null } = { solana: null, stellar: null };
  const visit = (w: unknown) => {
    if (!w || typeof w !== 'object') return;
    const o = w as Record<string, unknown>;
    const addr = (o.address ?? o.publicKey ?? o.public_key) as string | undefined;
    const chain = String(o.chain ?? o.network ?? '').toUpperCase();
    if (typeof addr === 'string') {
      const stellarLike = /^G[A-Z2-7]{55}$/.test(addr);
      const solanaLike = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(addr);
      if (solanaLike && (chain.includes('SOLANA') || !chain)) out.solana ??= addr;
      else if (stellarLike) out.stellar ??= addr;
    }
    for (const v2 of Object.values(o)) if (v2 && typeof v2 === 'object') visit(v2);
  };
  visit(v.wallet);
  if (!out.solana && hint) { try { new PublicKey(hint); out.solana = hint; } catch { /* ignore */ } }
  return out;
}

/** The sign-in provider's profile photo (Google through Pollar), if the profile has one. Only https image links are kept. */
function photoFrom(v: PollarVerified): string | null {
  const pr = (v.profile ?? {}) as Record<string, unknown>;
  for (const k of ['picture', 'photo', 'photoUrl', 'photo_url', 'avatar', 'avatarUrl', 'avatar_url', 'image', 'imageUrl', 'profileImage']) {
    const x = pr[k];
    if (typeof x === 'string' && /^https:\/\/[^\s"'<>]{8,500}$/.test(x)) return x;
  }
  return null;
}

export async function upsertFromPollar(v: PollarVerified, solanaHint?: string | null) {
  const email = typeof v.profile?.email === 'string' ? v.profile.email.slice(0, 200) : null;
  const name = typeof v.profile?.name === 'string' ? v.profile.name.slice(0, 120) : null;
  const w = walletsFrom(v, solanaHint);
  const photo = photoFrom(v);
  const existing = await one<{ id: string }>('select id from users where pollar_user_id = $1', [v.userId]);
  if (existing) {
    await q(`update users set email = coalesce($2, email), display_name = coalesce($3, display_name), auth_provider = coalesce($4, auth_provider),
             pollar_wallet_solana = coalesce($5, pollar_wallet_solana), pollar_wallet_stellar = coalesce($6, pollar_wallet_stellar), photo_url = coalesce($7, photo_url), last_seen_at = now() where id = $1`,
      [existing.id, email, name, v.authProvider ?? null, w.solana, w.stellar, photo]);
    return existing.id;
  }
  const seat = Keypair.generate();
  const row = await one<{ id: string }>(
    `insert into users (pollar_user_id, email, display_name, auth_provider, pollar_wallet_solana, pollar_wallet_stellar, seat_pubkey, seat_secret_enc, photo_url)
     values ($1,$2,$3,$4,$5,$6,$7,$8,$9)
     on conflict (pollar_user_id) do update set last_seen_at = now() returning id`,
    [v.userId, email, name, v.authProvider ?? null, w.solana, w.stellar, seat.publicKey.toBase58(), seal(seat.secretKey, 'seat:' + seat.publicKey.toBase58()), photo]);
  return row!.id;
}

export async function seatOf(userId: string): Promise<Keypair> {
  const r = await one<{ seat_pubkey: string; seat_secret_enc: string }>('select seat_pubkey, seat_secret_enc from users where id = $1', [userId]);
  if (!r) throw new Error('no user');
  const kp = Keypair.fromSecretKey(open(r.seat_secret_enc, 'seat:' + r.seat_pubkey));
  if (kp.publicKey.toBase58() !== r.seat_pubkey) throw new Error('seat mismatch');
  return kp;
}

/** Gives a new account its USDC (Circle devnet) once. Safe to call again: it only runs if not done. */
export async function welcomeFund(userId: string) {
  const claimed = await one<{ seat_pubkey: string }>(
    `update users set welcome_usdc_at = now() where id = $1 and welcome_usdc_at is null returning seat_pubkey`, [userId]);
  if (!claimed) return null;
  try {
    const sig = await fundFromTreasury(new PublicKey(claimed.seat_pubkey), BigInt(WELCOME_USD * MICRO));
    if (!sig) { await q('update users set welcome_usdc_at = null where id = $1', [userId]); return null; } // treasury low: the welcome waits, Add USDC on Me points to Circle's faucet
    await q('insert into money_moves(user_id, kind, amount, sig) values ($1, $2, $3, $4)', [userId, 'welcome', WELCOME_USD * MICRO, sig]);
    return sig;
  } catch (e) {
    await q('update users set welcome_usdc_at = null where id = $1', [userId]);
    throw e;
  }
}
