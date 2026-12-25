-- مذاكِر: مين فتح ميني القانون (ملف HTML أو try/law-mini.html). الصفحة تقدر «تسجّل» بس، والقراءة لصاحب المشروع.
-- المسجّل: جهاز (رقم عشوائي)، الاسم لو الطالب كتبه، الشعبة، فتح/بدأ/خلّص والدرجة، ملف ولا موقع، نوع الجهاز. مفيش إجابات ولا موبايل ولا مكان.
create table if not exists public.mz_mini (
  id bigserial primary key,
  at timestamptz not null default now(),
  device text not null check (device ~ '^[0-9A-Za-z]{6,32}$'),
  name text not null default '' check (char_length(name) <= 80),
  track text not null default '' check (track in ('', 'انتظام', 'انتساب')),
  event text not null check (event in ('open', 'start', 'finish')),
  score integer check (score between 0 and 200),
  total integer check (total between 0 and 200),
  src text not null default '' check (src in ('', 'ملف', 'موقع')),
  kind text not null default '' check (char_length(kind) <= 20)
);
create index if not exists mz_mini_at on public.mz_mini (at desc);
alter table public.mz_mini enable row level security;
revoke all on public.mz_mini from anon, authenticated;
revoke all on sequence public.mz_mini_id_seq from anon, authenticated;

create or replace function public.mz_mini_seen(p_dev text, p_name text, p_track text, p_event text, p_score integer, p_total integer, p_src text, p_kind text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from public.mz_mini) >= 200000 then return; end if;
  if (select count(*) from public.mz_mini where device = p_dev and at > now() - interval '1 day') >= 200 then return; end if;
  insert into public.mz_mini (device, name, track, event, score, total, src, kind)
  values (p_dev, left(coalesce(p_name, ''), 80), p_track, p_event, p_score, p_total, p_src, left(coalesce(p_kind, ''), 20));
end $$;
revoke all on function public.mz_mini_seen(text, text, text, text, integer, integer, text, text) from public, authenticated;
grant execute on function public.mz_mini_seen(text, text, text, text, integer, integer, text, text) to anon;

-- مين دخل (لصاحب المشروع من SQL Editor):
-- select coalesce(nullif(max(name) filter (where name <> ''), ''), '(من غير اسم)') as name, track, max(src) as src, max(kind) as kind,
--   min(at) at time zone 'Africa/Cairo' as first, max(at) at time zone 'Africa/Cairo' as last,
--   count(*) filter (where event = 'start') as starts, max(score) filter (where event = 'finish') as best, max(total) as of
-- from public.mz_mini group by device, track order by last desc;
