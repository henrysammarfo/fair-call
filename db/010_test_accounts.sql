-- Accounts made by our own tests (dev login, wallet sign-in tests run with the operator token) are flagged and left out of /numbers.
alter table users add column if not exists is_test boolean not null default false;
update users set is_test = true where pollar_user_id like 'dev-%';
