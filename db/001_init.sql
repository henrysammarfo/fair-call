-- Fair Call schema. Applied by scripts/migrate.mjs. Never edit an applied file; add a new one.
create table if not exists users (
  id uuid primary key default gen_random_uuid(),
  pollar_user_id text unique not null,
  email text,
  display_name text,
  auth_provider text,
  pollar_wallet_solana text,
  pollar_wallet_stellar text,
  seat_pubkey text unique not null,
  seat_secret_enc text not null,
  welcome_funded_at timestamptz,
  created_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now()
);
create table if not exists sessions (
  id text primary key,              -- sha256 of the cookie token, never the token itself
  user_id uuid not null references users(id) on delete cascade,
  user_agent text,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null,
  revoked_at timestamptz
);
create index if not exists sessions_user on sessions(user_id);
create table if not exists markets (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  question text not null,
  category text not null default 'World',
  yes_means text not null,
  no_means text not null,
  sources jsonb not null default '[]',
  unclear_rule text not null,
  deadline timestamptz not null,
  rule_hash text not null,
  lock_sig text,
  market_id bigint,
  market_pda text,
  create_sig text,
  creator_user_id uuid references users(id),
  status text not null default 'open',   -- draft | open | deciding | settled | review
  outcome text,                         -- yes | no
  price_yes_bps int not null default 5000,
  volume_micro bigint not null default 0,
  traders int not null default 0,
  is_example boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists markets_status on markets(status, deadline);
create table if not exists trades (
  id uuid primary key default gen_random_uuid(),
  market_id uuid not null references markets(id) on delete cascade,
  user_id uuid not null references users(id),
  side text not null,          -- yes | no
  action text not null,        -- buy | sell
  amount_in bigint not null,   -- micro units of what was paid
  amount_out bigint not null,  -- micro units received
  price_after_bps int not null,
  sig text not null unique,
  created_at timestamptz not null default now()
);
create index if not exists trades_market on trades(market_id, created_at);
create index if not exists trades_user on trades(user_id, created_at);
create table if not exists verdicts (
  id uuid primary key default gen_random_uuid(),
  market_id uuid not null references markets(id) on delete cascade,
  status text not null,        -- running | decided | review | failed
  outcome text,
  evidence jsonb not null default '[]',
  votes jsonb not null default '[]',
  summary text,
  memo_sig text,
  resolve_sig text,
  started_at timestamptz not null default now(),
  finished_at timestamptz
);
create unique index if not exists verdicts_one_running on verdicts(market_id) where status = 'running';
create table if not exists claims (
  id uuid primary key default gen_random_uuid(),
  market_id uuid not null references markets(id) on delete cascade,
  user_id uuid not null references users(id),
  amount bigint not null,
  sig text not null unique,
  created_at timestamptz not null default now(),
  unique (market_id, user_id)
);
create table if not exists money_moves (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id),
  kind text not null,          -- welcome | pollar_in | cash_out
  amount bigint not null,
  sig text,
  created_at timestamptz not null default now()
);
create table if not exists schema_migrations (name text primary key, applied_at timestamptz not null default now());
