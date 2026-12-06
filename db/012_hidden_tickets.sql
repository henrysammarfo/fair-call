-- Tickets opened on pm-AMM mUSDC before Ticket moved to Circle devnet USDC are hidden from the public lists once they are replaced.
-- Their pages, stakes, payouts and refunds keep working; they only stop being offered to new people.
alter table tickets add column if not exists hidden boolean not null default false;
update tickets set hidden = true where collateral_mint = '3WQ8hCqTNwjrh8WzE2XyoZoUrd1miPcwWfMkmFPUMEWZ' and status in ('open', 'live');
