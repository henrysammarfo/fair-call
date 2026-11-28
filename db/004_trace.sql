-- Per-step timings of each referee run, shown as the trace on settled markets.
alter table verdicts add column if not exists trace jsonb
