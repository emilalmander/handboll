-- =====================================================================
-- GAMEPLAN – Samarbeten (spelarens minnesbank)
--
-- Spelaren bygger upp samarbeten med enskilda medspelare: t.ex. "Wanne"
-- med nr 6 eller "Rullebryt" med nr 9. Ett samarbete testas på träning och
-- match. Funkar det behåller man det, funkar det inte tar man bort det.
--
-- Medspelarna är ANTECKNINGAR i spelarens egen data – inte konton. Bara
-- nummer och/eller förnamn behövs. Samma regel som övrig spelardata gäller:
-- endast ägaren kan läsa och skriva (RLS), och sammansatta främmande
-- nycklar (id, user_id) hindrar koppling till någon annans rader.
-- =====================================================================

-- ---------------------------------------------------------------------
-- Medspelare
-- ---------------------------------------------------------------------
create table public.teammates (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  shirt_number smallint check (shirt_number between 0 and 99),
  name text check (char_length(name) between 1 and 40),
  position text check (position in ('V6', 'H6', 'V9', 'M9', 'H9', 'LS', 'MV')),
  handedness text check (handedness in ('right', 'left')),
  role text check (char_length(role) <= 80),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, user_id),
  -- En medspelare måste gå att känna igen: nummer eller namn.
  check (shirt_number is not null or name is not null)
);

create index teammates_user_idx on public.teammates (user_id, shirt_number);

create trigger teammates_updated_at
  before update on public.teammates
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------
-- Samarbeten med en medspelare
-- status: testing = testar, works = funkar (behålls), dropped = borttaget
-- ---------------------------------------------------------------------
create table public.teammate_plays (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  teammate_id uuid not null,
  name text not null check (char_length(name) between 1 and 60),
  note text check (char_length(note) <= 1000),
  status text not null default 'testing' check (status in ('testing', 'works', 'dropped')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, user_id),
  foreign key (teammate_id, user_id)
    references public.teammates (id, user_id) on delete cascade
);

create index teammate_plays_teammate_idx on public.teammate_plays (teammate_id);

create trigger teammate_plays_updated_at
  before update on public.teammate_plays
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------
-- Försök: hur det gick när samarbetet testades
-- ---------------------------------------------------------------------
create table public.play_tries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  play_id uuid not null,
  tried_on date not null default current_date,
  context text not null check (context in ('training', 'match')),
  outcome text not null check (outcome in ('good', 'mixed', 'bad')),
  note text check (char_length(note) <= 300),
  training_session_id uuid,
  created_at timestamptz not null default now(),
  foreign key (play_id, user_id)
    references public.teammate_plays (id, user_id) on delete cascade
);

create index play_tries_play_idx on public.play_tries (play_id, tried_on desc);

-- En träning kan ha ett samarbete som dagens fokus. När träningen
-- utvärderas sparas ett försök automatiskt.
alter table public.training_sessions
  add column teammate_play_id uuid,
  add unique (id, user_id),
  add foreign key (teammate_play_id, user_id)
    references public.teammate_plays (id, user_id) on delete set null (teammate_play_id);

alter table public.play_tries
  add foreign key (training_session_id, user_id)
    references public.training_sessions (id, user_id) on delete cascade;

-- Ett försök per utvärderad träning.
create unique index play_tries_training_idx on public.play_tries (training_session_id)
  where training_session_id is not null;

-- ---------------------------------------------------------------------
-- Behörigheter: full CRUD endast för ägaren
-- Supabase ger nya tabeller standardrättigheter för anon och authenticated.
-- Ta bort dem först, så att anonyma besökare nekas helt (inte bara får
-- tomma svar via RLS).
-- ---------------------------------------------------------------------
revoke all on public.teammates, public.teammate_plays, public.play_tries from anon, authenticated;

do $$
declare
  t text;
begin
  foreach t in array array['teammates', 'teammate_plays', 'play_tries'] loop
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
    execute format('alter table public.%I enable row level security', t);
    execute format(
      'create policy "Endast ägaren" on public.%I for all to authenticated '
      'using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()))', t);
  end loop;
end;
$$;

-- ---------------------------------------------------------------------
-- Exporten tar med samarbeten (medspelare → samarbeten → försök)
-- ---------------------------------------------------------------------
create or replace function public.export_my_data()
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  select jsonb_build_object(
    'exported_at', now(),
    'profile', (select to_jsonb(p) from public.profiles p where p.id = auth.uid()),
    'identity', (select to_jsonb(i) from public.player_identity i where i.user_id = auth.uid()),
    'identity_history', coalesce((select jsonb_agg(to_jsonb(s) order by s.captured_at) from public.identity_snapshots s where s.user_id = auth.uid()), '[]'::jsonb),
    'traits', coalesce((select jsonb_agg(to_jsonb(t) order by t.created_at) from public.player_traits t where t.user_id = auth.uid()), '[]'::jsonb),
    'focus_areas', coalesce((select jsonb_agg(to_jsonb(f) order by f.created_at) from public.focus_areas f where f.user_id = auth.uid()), '[]'::jsonb),
    'weekly_plans', coalesce((select jsonb_agg(to_jsonb(w) || jsonb_build_object('items',
        coalesce((select jsonb_agg(to_jsonb(i) order by i.position) from public.weekly_plan_items i where i.plan_id = w.id), '[]'::jsonb))
        order by w.week_start) from public.weekly_plans w where w.user_id = auth.uid()), '[]'::jsonb),
    'training_sessions', coalesce((select jsonb_agg(to_jsonb(t) order by t.session_date) from public.training_sessions t where t.user_id = auth.uid()), '[]'::jsonb),
    'matches', coalesce((select jsonb_agg(to_jsonb(m) || jsonb_build_object(
        'notes', coalesce((select jsonb_agg(to_jsonb(n) order by n.position, n.created_at) from public.match_notes n where n.match_id = m.id), '[]'::jsonb),
        'reflection', (select to_jsonb(r) from public.match_reflections r where r.match_id = m.id))
        order by m.match_date) from public.matches m where m.user_id = auth.uid()), '[]'::jsonb),
    'custom_situations', coalesce((select jsonb_agg(to_jsonb(c) order by c.created_at) from public.custom_situations c where c.user_id = auth.uid()), '[]'::jsonb),
    'teammates', coalesce((select jsonb_agg(to_jsonb(tm) || jsonb_build_object('plays',
        coalesce((select jsonb_agg(to_jsonb(pl) || jsonb_build_object('tries',
            coalesce((select jsonb_agg(to_jsonb(tr) order by tr.tried_on, tr.created_at) from public.play_tries tr where tr.play_id = pl.id), '[]'::jsonb))
          order by pl.created_at) from public.teammate_plays pl where pl.teammate_id = tm.id), '[]'::jsonb))
        order by tm.shirt_number nulls last, tm.created_at) from public.teammates tm where tm.user_id = auth.uid()), '[]'::jsonb)
  );
$$;
