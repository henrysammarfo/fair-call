import 'server-only';

function need(name: string): string {
  const v = process.env[name];
  if (!v) throw new Error(`Missing environment variable ${name}`);
  return v;
}

export const env = {
  get databaseUrl() { return need('DATABASE_URL'); },
  get seatKey() { return Buffer.from(need('SEAT_ENC_KEY'), 'base64'); },
  get treasurySecret() { return need('TREASURY_SECRET'); },
  get refereeSecret() { return need('REFEREE_SECRET'); },
  get mint() { return need('PUSD_MINT'); },
  get rpcUrl() { return process.env.SOLANA_RPC_URL || 'https://api.devnet.solana.com'; },
  get pollarSecret() { return need('POLLAR_SECRET_KEY'); },
  get firecrawlKey() { return process.env.FIRECRAWL_API_KEY || ''; },
  get groqKey() { return process.env.GROQ_API_KEY || ''; },
  get elevenKey() { return process.env.ELEVENLABS_API_KEY || ''; },
  get cluster() { return (process.env.SOLANA_CLUSTER || 'devnet') as 'devnet' | 'localnet'; },
};
