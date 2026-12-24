-- مذاكِر: سجل المستخدمين. الصق الملف في Supabase ← SQL Editor ← Run.
-- البرنامج يقدر «يسجّل» بس. القراءة لصاحب المشروع من لوحة Supabase (جدول mz_users).
create table if not exists public.mz_users (
  device text primary key check (device ~ '^[0-9A-Za-z]{6,32}$'),
  name text not null check (char_length(name) <= 80),
  status text not null default '' check (char_length(status) <= 60),
  track text not null default '' check (track in ('', 'انتظام', 'انتساب')),
  kind text not null default '' check (char_length(kind) <= 20),
  first_seen timestamptz not null default now(),
  last_seen timestamptz not null default now(),
  days integer not null default 1
);
alter table public.mz_users enable row level security;
revoke all on public.mz_users from anon, authenticated;

create or replace function public.mz_seen(p_dev text, p_name text, p_status text, p_track text, p_kind text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  -- سقف عشان محدش يغرّق الجدول
  if (select count(*) from public.mz_users) >= 20000 and not exists (select 1 from public.mz_users where device = p_dev) then return; end if;
  insert into public.mz_users as u (device, name, status, track, kind) values (p_dev, p_name, p_status, p_track, p_kind)
  on conflict (device) do update set name = excluded.name, status = excluded.status, kind = excluded.kind,
    track = case when excluded.track = '' then u.track else excluded.track end,
    days = u.days + (case when (u.last_seen at time zone 'Africa/Cairo')::date < (now() at time zone 'Africa/Cairo')::date then 1 else 0 end),
    last_seen = now();
end $$;
revoke all on function public.mz_seen(text, text, text, text, text) from public, authenticated;
grant execute on function public.mz_seen(text, text, text, text, text) to anon;
