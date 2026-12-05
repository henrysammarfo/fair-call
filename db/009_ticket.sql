-- Ticket (new work after 25b6ddb, Dec 2026). One ticket = one pm-AMM bet vault whose resolver is the ticket_oracle PDA.
-- On-chain state is the source of truth for money; these rows are the listing, the rule text and a fast index.
alter table users alter column pollar_user_id drop not null;
alter table users add column if not exists wallet_login text unique;
alter table users add column if not exists practice_funded_at timestamptz;
create table if not exists wallet_nonces (
  nonce text primary key,
  pubkey text not null,
  created_at timestamptz not null default now(),
  used_at timestamptz
);
create table if not exists tickets (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  lane text not null,                    -- price | official | combo
  category text not null,                -- Prints | Rates | Esports | Crypto | Combo
  title text not null,
  yes_means text not null,
  no_means text not null,
  rule_text text not null,
  rule_hash text not null,               -- sha256(rule_text), also locked on chain in the Rule account
  source_name text not null,
  source_url text not null,
  note text,
  vault_id bigint,
  bet_vault text unique,
  rule_pda text,
  market_id bigint,
  market_pda text,
  commit_end timestamptz not null,
  market_end timestamptz not null,
  void_grace_secs int not null,
  feed_id text,
  price_account text,
  strike_raw bigint,
  expo int,
  above boolean,
  leg_a uuid references tickets(id),
  leg_b uuid references tickets(id),
  side_a smallint,
  side_b smallint,
  house_seed_micro bigint not null default 0,
  status text not null default 'pending', -- pending | open | live | resolved | settled | voided | refunding
  outcome text,                           -- yes | no
  evidence_url text,
  evidence_hash text,
  observed text,
  create_sig text, rule_sig text, seed_sig text, launch_sig text, resolve_sig text, settle_sig text, void_sig text,
  created_by uuid references users(id),
  featured boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists tickets_status on tickets(status, market_end);
create table if not exists stakes (
  id uuid primary key default gen_random_uuid(),
  ticket_id uuid not null references tickets(id) on delete cascade,
  user_id uuid references users(id),
  wallet text not null,
  wallet_kind text not null,              -- seat | solflare | house
  side text not null,                     -- yes | no
  amount bigint not null,
  sig text not null unique,
  created_at timestamptz not null default now()
);
create index if not exists stakes_user on stakes(user_id, created_at);
create index if not exists stakes_ticket on stakes(ticket_id);
create table if not exists payouts (
  id uuid primary key default gen_random_uuid(),
  ticket_id uuid not null references tickets(id) on delete cascade,
  user_id uuid references users(id),
  wallet text not null,
  kind text not null,                     -- claim | refund
  amount bigint not null,
  sig text not null unique,
  created_at timestamptz not null default now(),
  unique (ticket_id, wallet)
);
create table if not exists keeper_runs (
  id bigserial primary key,
  started_at timestamptz not null default now(),
  finished_at timestamptz,
  source text,
  actions jsonb not null default '[]',
  error text
);
create table if not exists rate_events (
  id bigserial primary key,
  bucket text not null,
  key_hash text not null,
  created_at timestamptz not null default now()
);
create index if not exists rate_events_lookup on rate_events(bucket, key_hash, created_at)
