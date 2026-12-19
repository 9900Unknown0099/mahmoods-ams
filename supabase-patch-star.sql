-- Run once in Supabase > SQL Editor (only needed if you already ran supabase-setup.sql).
drop policy if exists "site can add events" on public.events;
create policy "site can add events" on public.events for insert to anon, authenticated
  with check (name in ('view','time','download','rating','help_open','help_vote','help_search_empty','help_arrive','star_click','star_dismiss')
              and pg_column_size(data) < 2000);
