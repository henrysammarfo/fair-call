// Gives our devnet SPL mint a name on chain: "USDC (devnet test)". Treasury is mint authority.
// node scripts/mint-metadata.mjs <treasury.json> <mint pubkey> <rpc>
import { Connection, Keypair, PublicKey, SystemProgram, Transaction, TransactionInstruction, sendAndConfirmTransaction } from '@solana/web3.js';
import fs from 'fs';
const [kp, mintArg, rpc] = process.argv.slice(2);
const t = Keypair.fromSecretKey(Uint8Array.from(JSON.parse(fs.readFileSync(kp, 'utf8'))));
const mint = new PublicKey(mintArg);
const MPL = new PublicKey('metaqbxxUerdq28cj1RbAWkYQm3ybzjb6a8bt518x1s');
const [md] = PublicKey.findProgramAddressSync([Buffer.from('metadata'), MPL.toBuffer(), mint.toBuffer()], MPL);
const str = (s) => { const b = Buffer.from(s, 'utf8'); const l = Buffer.alloc(4); l.writeUInt32LE(b.length); return Buffer.concat([l, b]); };
const conn = new Connection(rpc, 'confirmed');
const exists = await conn.getAccountInfo(md);
const dataV2 = Buffer.concat([str('USDC (devnet test)'), str('USDC'), str('https://faircall-app.vercel.app/disclaimer'), Buffer.from([0, 0]), Buffer.from([0]), Buffer.from([0]), Buffer.from([0])]);
let ix;
if (!exists) {
  ix = new TransactionInstruction({ programId: MPL, keys: [
    { pubkey: md, isSigner: false, isWritable: true }, { pubkey: mint, isSigner: false, isWritable: false },
    { pubkey: t.publicKey, isSigner: true, isWritable: false }, { pubkey: t.publicKey, isSigner: true, isWritable: true },
    { pubkey: t.publicKey, isSigner: true, isWritable: false }, { pubkey: SystemProgram.programId, isSigner: false, isWritable: false }],
    data: Buffer.concat([Buffer.from([33]), dataV2, Buffer.from([1]), Buffer.from([0])]) });
} else {
  ix = new TransactionInstruction({ programId: MPL, keys: [{ pubkey: md, isSigner: false, isWritable: true }, { pubkey: t.publicKey, isSigner: true, isWritable: false }],
    data: Buffer.concat([Buffer.from([15]), Buffer.from([1]), dataV2, Buffer.from([0]), Buffer.from([0]), Buffer.from([0])]) });
}
const sig = await sendAndConfirmTransaction(conn, new Transaction().add(ix), [t]);
console.log(exists ? 'updated' : 'created', 'metadata', md.toBase58(), 'sig', sig);
