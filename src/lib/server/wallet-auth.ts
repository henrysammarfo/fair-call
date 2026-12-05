import 'server-only';
import { PublicKey } from '@solana/web3.js';
import { verify as edVerify } from 'node:crypto';
import bs58 from 'bs58';
export function walletMessage(host: string, pubkey: string, nonce: string) {
  return `${host} wants you to sign in to Ticket with your Solana account:\n${pubkey}\n\nThis only proves you own this wallet. It costs nothing and moves no money.\n\nNonce: ${nonce}`;
}
const SPKI_ED25519 = Buffer.from('302a300506032b6570032100', 'hex');
/** Verifies an ed25519 signature with Node's built-in crypto (no extra dependency). */
export function verifyWalletSig(pubkey: string, message: string, sigB58: string) {
  const key = Buffer.concat([SPKI_ED25519, Buffer.from(new PublicKey(pubkey).toBytes())]);
  const sig = Buffer.from(bs58.decode(sigB58));
  if (sig.length !== 64) return false;
  return edVerify(null, Buffer.from(message, 'utf8'), { key, format: 'der', type: 'spki' }, sig);
}
