-- Website v10: the early-access form also records the finish in the basket, the 18+ confirmation
-- and when consent was given (the DPDP Act asks us to be able to show consent).
-- Run once in Supabase → SQL Editor. Safe to run again.

alter table public.subscribers add column if not exists finish       text check (char_length(finish) <= 60);
alter table public.subscribers add column if not exists adult        boolean not null default false;
alter table public.subscribers add column if not exists consented_at timestamptz;

-- Visitors still may only add rows: no reading, changing or deleting (see 001).
revoke all on public.subscribers, public.messages from anon;
grant insert on public.subscribers, public.messages to anon;

-- Handy views for the team in the Table Editor (not visible to visitors).
create or replace view public.recent_interest with (security_invoker = true) as
  select created_at, email, finish, page from public.subscribers order by created_at desc;
revoke all on public.recent_interest from anon, authenticated;
