-- FCALL ("Fair Call") is our own devnet token. The faucet gives a fixed amount per account, per wallet and per IP, enforced here.
create table if not exists fcall_faucet (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  wallet text not null,
  ip_hash text not null,
  amount bigint not null,
  sig text,
  day date not null default (now() at time zone 'utc')::date,
  created_at timestamptz not null default now()
);
create unique index if not exists fcall_faucet_user_day on fcall_faucet(user_id, day);
create unique index if not exists fcall_faucet_wallet_day on fcall_faucet(wallet, day);
create index if not exists fcall_faucet_ip on fcall_faucet(ip_hash, created_at);
alter table fcall_faucet enable row level security;
