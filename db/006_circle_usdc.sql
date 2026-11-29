-- Bets move to Circle's devnet USDC. Each market remembers its token; old markets keep their own.
alter table markets add column if not exists mint text;
alter table users add column if not exists welcome_usdc_at timestamptz;
