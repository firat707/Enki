-- SSAT 2026 | Supabase SQL Editor | Tamamını birlikte çalıştırın.
-- Başka uygulamaların tabloları ve mevcut hesaplar değişmez.
begin;
create table if not exists public.ssat_reports (
 id uuid primary key default gen_random_uuid(),
 owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
 title text not null check (char_length(btrim(title)) between 1 and 220),
 report jsonb not null check (
   jsonb_typeof(report) = 'object' and report ? 'claims'
   and jsonb_typeof(report->'claims') = 'array' and not (report ? 'pages')
   and octet_length(report::text) <= 2097152
 ),
 created_at timestamptz not null default now()
);
create index if not exists ssat_reports_owner_created on public.ssat_reports(owner_id,created_at desc);
alter table public.ssat_reports enable row level security;
revoke all on table public.ssat_reports from public,anon,authenticated;
grant select,delete on public.ssat_reports to authenticated;
grant insert(title,report) on public.ssat_reports to authenticated;
drop policy if exists ssat_read_own on public.ssat_reports;
drop policy if exists ssat_insert_own on public.ssat_reports;
drop policy if exists ssat_delete_own on public.ssat_reports;
create policy ssat_read_own on public.ssat_reports for select to authenticated
 using ((select auth.uid())=owner_id);
create policy ssat_insert_own on public.ssat_reports for insert to authenticated
 with check ((select auth.uid())=owner_id);
create policy ssat_delete_own on public.ssat_reports for delete to authenticated
 using ((select auth.uid())=owner_id);

-- Günlük yapay zekâ istek sayacı. Belge, alıntı veya sır içermez.
create table if not exists public.ssat_ai_usage (
 user_id uuid not null references auth.users(id) on delete cascade,
 utc_day date not null,
 requests integer not null default 0 check (requests>=0),
 primary key (utc_day,user_id)
);
alter table public.ssat_ai_usage enable row level security;
revoke all on public.ssat_ai_usage from public,anon,authenticated;
create or replace function public.ssat_reserve_ai(p_user uuid)
returns boolean language plpgsql security definer set search_path='' as $$
declare
 day_key date := (now() at time zone 'utc')::date;
 total integer;
begin
 perform pg_catalog.pg_advisory_xact_lock(202604515);
 select coalesce(sum(requests),0) into total from public.ssat_ai_usage where utc_day=day_key;
 if total >= 100 then return false; end if;
 insert into public.ssat_ai_usage as u (user_id,utc_day,requests) values(p_user,day_key,1)
 on conflict(utc_day,user_id) do update set requests=u.requests+1 where u.requests<10;
 return found;
end
$$;
revoke all on function public.ssat_reserve_ai(uuid) from public,anon,authenticated;
grant execute on function public.ssat_reserve_ai(uuid) to service_role;
notify pgrst, 'reload schema';
commit;
select 'SSAT 2026' as app, relname as tablo, relrowsecurity as rls
from pg_catalog.pg_class where relnamespace='public'::regnamespace
and relname in ('ssat_reports','ssat_ai_usage') order by relname;
