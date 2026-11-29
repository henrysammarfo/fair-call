-- Win cards: one row per person per settled market they won or got refunded. seen_at is set when the
-- "You won" card has been shown, so it shows once, on any device. The id is the public share link.
create table if not exists win_cards (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  market_id uuid not null references markets(id) on delete cascade,
  kind text not null,
  side text,
  stake bigint not null default 0,
  payout bigint not null default 0,
  token text not null default 'USDC',
  seen_at timestamptz,
  created_at timestamptz not null default now(),
  unique (user_id, market_id)
);
create index if not exists win_cards_unseen on win_cards(user_id) where seen_at is null;
alter table win_cards enable row level security;
