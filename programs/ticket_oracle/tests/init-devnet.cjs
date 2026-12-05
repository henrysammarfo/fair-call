// One-time devnet setup: create the Config account (admin = treasury, attester = official-source signer).
const fs = require('fs');
const { Connection, Keypair, Transaction, sendAndConfirmTransaction, PublicKey } = require('@solana/web3.js');
const L = require('./lib.cjs');
(async () => {
  const c = new Connection(fs.readFileSync(process.env.RPC_FILE, 'utf8').trim(), 'confirmed');
  const admin = Keypair.fromSecretKey(Uint8Array.from(JSON.parse(fs.readFileSync(process.env.ADMIN_FILE, 'utf8'))));
  const att = Keypair.fromSecretKey(Uint8Array.from(JSON.parse(fs.readFileSync(process.env.ATTESTER_FILE, 'utf8'))));
  const cfg = L.configPda();
  if (await c.getAccountInfo(cfg)) { console.log('config exists', cfg.toBase58()); return; }
  const sig = await sendAndConfirmTransaction(c, new Transaction().add(L.ixs.initConfig({ admin: admin.publicKey, attester: att.publicKey })), [admin]);
  console.log('config', cfg.toBase58(), 'sig', sig);
})().catch((e) => { console.error(String(e).slice(0, 500)); process.exit(1); });
