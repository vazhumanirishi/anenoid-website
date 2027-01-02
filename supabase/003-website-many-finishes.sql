-- A visitor may choose any number of finishes when registering interest. They are saved in
-- subscribers.finish as one line, e.g. "Midnight Black, Chalk White". Room for all eight.
-- Run once in Supabase → SQL Editor. Safe to run again.

alter table public.subscribers drop constraint if exists subscribers_finish_check;
alter table public.subscribers add constraint subscribers_finish_check check (char_length(finish) <= 300);
