-- Supabase: link each user to their Supabase Auth identity, and lock the tables away from the public API.
-- Supabase exposes the public schema over its REST API. The app only talks to Postgres from the server,
-- so row level security is turned on with no policies: anon and authenticated keys can read nothing.
alter table users add column if not exists supabase_user_id uuid;
alter table users enable row level security;
alter table sessions enable row level security;
alter table markets enable row level security;
alter table trades enable row level security;
alter table verdicts enable row level security;
alter table claims enable row level security;
alter table money_moves enable row level security;
alter table schema_migrations enable row level security
