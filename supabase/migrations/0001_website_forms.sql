-- Anenoid website: what visitors send from the site.
-- Visitors (the anon role) may add rows and nothing else: no reading, changing or deleting.
-- Read them in the Supabase dashboard, or with the service key on a server.

create table if not exists public.reservations (
  id          bigint generated always as identity primary key,
  created_at  timestamptz not null default now(),
  reference   text not null check (char_length(reference) between 4 and 40),
  items       text not null check (char_length(items) <= 500),
  name        text not null check (char_length(name) <= 120),
  email       text not null check (char_length(email) <= 254 and email ~* '^[^\s@]+@[^\s@]+\.[^\s@]+$'),
  phone       text check (char_length(phone) <= 20),
  pincode     text check (pincode ~ '^[1-9][0-9]{5}$'),
  page        text check (char_length(page) <= 200),
  details     jsonb not null default '{}'::jsonb check (pg_column_size(details) <= 4000)
);

create table if not exists public.messages (
  id          bigint generated always as identity primary key,
  created_at  timestamptz not null default now(),
  kind        text not null check (char_length(kind) <= 40),
  name        text check (char_length(name) <= 120),
  email       text check (char_length(email) <= 254),
  phone       text check (char_length(phone) <= 20),
  message     text check (char_length(message) <= 5000),
  page        text check (char_length(page) <= 200),
  details     jsonb not null default '{}'::jsonb check (pg_column_size(details) <= 6000)
);

create table if not exists public.subscribers (
  id          bigint generated always as identity primary key,
  created_at  timestamptz not null default now(),
  email       text not null unique check (char_length(email) <= 254 and email ~* '^[^\s@]+@[^\s@]+\.[^\s@]+$'),
  page        text check (char_length(page) <= 200)
);

alter table public.reservations enable row level security;
alter table public.messages     enable row level security;
alter table public.subscribers  enable row level security;

-- insert only, for visitors; no select/update/delete policy exists, so those are refused
drop policy if exists "visitors add reservations" on public.reservations;
create policy "visitors add reservations" on public.reservations for insert to anon with check (true);
drop policy if exists "visitors send messages" on public.messages;
create policy "visitors send messages"   on public.messages     for insert to anon with check (true);
drop policy if exists "visitors subscribe" on public.subscribers;
create policy "visitors subscribe"       on public.subscribers  for insert to anon with check (true);

-- the anon role needs the table privilege as well as the policy; nothing more than insert
revoke all on public.reservations, public.messages, public.subscribers from anon;
grant insert on public.reservations, public.messages, public.subscribers to anon;
