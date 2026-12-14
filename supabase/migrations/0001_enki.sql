-- Enki: kayıt, giriş, değerlendirme kayıtları ve paket hakları
-- Supabase SQL Editor'da bir kez çalıştırılır.

create extension if not exists pgcrypto;

-- Kullanıcı profilleri (auth.users ile bire bir)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  institution text,
  email text,
  is_admin boolean not null default false,
  created_at timestamptz not null default now()
);

-- Değerlendirme hakları
-- appraisals_left: kalan değerlendirme sayısı (null: sınırsız)
-- words_left: kalan kelime hakkı (null: kelime sınırı yok)
create table if not exists public.entitlements (
  user_id uuid primary key references auth.users(id) on delete cascade,
  package text not null default 'deneme',
  appraisals_left integer,
  words_left integer,
  unlimited boolean not null default false,
  editor boolean not null default false,
  updated_at timestamptz not null default now()
);

-- Değerlendirme kayıtları (makale metni saklanmaz)
create table if not exists public.appraisals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  study_name text,
  word_count integer not null default 0,
  category text,
  quant_component text,
  model text,
  result jsonb,
  client_result jsonb,
  created_at timestamptz not null default now()
);
create index if not exists appraisals_user_idx on public.appraisals(user_id, created_at desc);

-- Paket talepleri
create table if not exists public.requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  package text not null check (package in ('p5','p10','pinf')),
  editor boolean not null default false,
  total integer,
  name text not null,
  email text not null,
  inst text,
  title text not null,
  note text,
  status text not null default 'yeni' check (status in ('yeni','onaylandi','reddedildi')),
  created_at timestamptz not null default now()
);
create index if not exists requests_created_idx on public.requests(created_at desc);

-- Yardımcı: oturumdaki kullanıcı yönetici mi?
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select is_admin from public.profiles where id = auth.uid()), false)
$$;

-- Yeni kayıtta profil ve bir ücretsiz deneme hakkı
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name, institution, email)
  values (new.id, new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'institution', new.email)
  on conflict (id) do nothing;
  insert into public.entitlements (user_id, package, appraisals_left, words_left)
  values (new.id, 'deneme', 1, null)
  on conflict (user_id) do nothing;
  return new;
end $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Talep tutarı sunucuda hesaplanır
create or replace function public.request_total() returns trigger
language plpgsql as $$
begin
  new.total := case new.package when 'p5' then 1000 when 'p10' then 1800 when 'pinf' then 7000 end
               + case when new.editor then 2500 else 0 end;
  if tg_op = 'INSERT' then
    new.user_id := coalesce(auth.uid(), new.user_id);
    new.status := 'yeni';
    new.created_at := now();
  end if;
  return new;
end $$;
drop trigger if exists requests_total on public.requests;
create trigger requests_total before insert or update of package, editor on public.requests
  for each row execute function public.request_total();

-- Hak ayırma ve iade (yalnızca sunucu işlevi çağırır)
create or replace function public.reserve_entitlement(p_user uuid, p_words integer)
returns boolean language plpgsql security definer set search_path = public as $$
declare ok boolean;
begin
  update public.entitlements
     set appraisals_left = case when unlimited or appraisals_left is null then appraisals_left else appraisals_left - 1 end,
         words_left = case when unlimited or words_left is null then words_left else words_left - p_words end,
         updated_at = now()
   where user_id = p_user
     and (unlimited or ((appraisals_left is null or appraisals_left >= 1)
                        and (words_left is null or words_left >= p_words)))
  returning true into ok;
  return coalesce(ok, false);
end $$;

create or replace function public.refund_entitlement(p_user uuid, p_words integer)
returns void language plpgsql security definer set search_path = public as $$
begin
  update public.entitlements
     set appraisals_left = case when unlimited or appraisals_left is null then appraisals_left else appraisals_left + 1 end,
         words_left = case when unlimited or words_left is null then words_left else words_left + p_words end,
         updated_at = now()
   where user_id = p_user;
end $$;

revoke all on function public.reserve_entitlement(uuid, integer) from public, anon, authenticated;
revoke all on function public.refund_entitlement(uuid, integer) from public, anon, authenticated;
grant execute on function public.reserve_entitlement(uuid, integer) to service_role;
grant execute on function public.refund_entitlement(uuid, integer) to service_role;

-- Ödeme alındıktan sonra yöneticinin bir talebi onaylayıp paketi tanımlaması
-- p5: +5 değerlendirme ve +50.000 kelime; p10: +10 ve +100.000; pinf: sınırsız
create or replace function public.grant_request(p_request uuid)
returns text language plpgsql security definer set search_path = public as $$
declare r public.requests;
begin
  if auth.uid() is not null and not public.is_admin() then
    raise exception 'Bu işlem için yönetici yetkisi gerekir.';
  end if;
  select * into r from public.requests where id = p_request for update;
  if not found then raise exception 'Talep bulunamadı.'; end if;
  if r.status = 'onaylandi' then return 'Bu talep daha önce onaylanmış.'; end if;

  insert into public.entitlements (user_id, package, appraisals_left, words_left)
  values (r.user_id, r.package, 0, 0)
  on conflict (user_id) do nothing;

  if r.package = 'pinf' then
    update public.entitlements set package = 'pinf', unlimited = true,
           editor = editor or r.editor, updated_at = now()
     where user_id = r.user_id;
  else
    update public.entitlements set
           package = r.package,
           appraisals_left = coalesce(appraisals_left, 0) + case r.package when 'p5' then 5 else 10 end,
           words_left = coalesce(words_left, 0) + case r.package when 'p5' then 50000 else 100000 end,
           editor = editor or r.editor,
           updated_at = now()
     where user_id = r.user_id;
  end if;

  update public.requests set status = 'onaylandi' where id = p_request;
  return 'Paket tanımlandı.';
end $$;
revoke all on function public.grant_request(uuid) from public, anon;
grant execute on function public.grant_request(uuid) to authenticated;

-- Satır düzeyi güvenlik
alter table public.profiles enable row level security;
alter table public.entitlements enable row level security;
alter table public.appraisals enable row level security;
alter table public.requests enable row level security;

drop policy if exists profiles_self_read on public.profiles;
create policy profiles_self_read on public.profiles for select
  using (id = auth.uid() or public.is_admin());
drop policy if exists profiles_self_update on public.profiles;
create policy profiles_self_update on public.profiles for update
  using (id = auth.uid()) with check (id = auth.uid());
revoke update on public.profiles from anon, authenticated;
grant update (full_name, institution) on public.profiles to authenticated;

drop policy if exists entitlements_self_read on public.entitlements;
create policy entitlements_self_read on public.entitlements for select
  using (user_id = auth.uid() or public.is_admin());
revoke insert, update, delete on public.entitlements from anon, authenticated;

drop policy if exists appraisals_self_read on public.appraisals;
create policy appraisals_self_read on public.appraisals for select
  using (user_id = auth.uid());
drop policy if exists appraisals_self_update on public.appraisals;
create policy appraisals_self_update on public.appraisals for update
  using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists appraisals_self_delete on public.appraisals;
create policy appraisals_self_delete on public.appraisals for delete
  using (user_id = auth.uid());
revoke insert, update on public.appraisals from anon, authenticated;
grant update (client_result, study_name) on public.appraisals to authenticated;

drop policy if exists requests_self_insert on public.requests;
create policy requests_self_insert on public.requests for insert
  with check (user_id = auth.uid());
drop policy if exists requests_read on public.requests;
create policy requests_read on public.requests for select
  using (user_id = auth.uid() or public.is_admin());
drop policy if exists requests_admin_update on public.requests;
create policy requests_admin_update on public.requests for update
  using (public.is_admin()) with check (public.is_admin());
revoke update on public.requests from anon, authenticated;
grant update (status) on public.requests to authenticated;
revoke all on public.requests from anon;
