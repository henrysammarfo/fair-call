-- Ticket collateral: each ticket records the mint it was opened with.
-- Rows already on chain stay on pm-AMM mUSDC (the column default). New tickets set Circle's Solana-devnet USDC in application code.
alter table tickets add column if not exists collateral_mint text not null default '3WQ8hCqTNwjrh8WzE2XyoZoUrd1miPcwWfMkmFPUMEWZ';
comment on column tickets.collateral_mint is 'SPL mint the bet vault was opened with. Existing tickets: pm-AMM mUSDC 3WQ8…; new tickets: Circle devnet USDC 4zMMC9…';
