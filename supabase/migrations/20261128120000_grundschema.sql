-- =====================================================================
-- GAMEPLAN – grundschema (etapp 1)
--
-- Princip: all spelardata är PRIVAT. Varje tabell har Row Level Security
-- där endast ägaren (auth.uid()) kan läsa och skriva. Ingen annan roll –
-- inte heller en framtida tränare – får läsrättigheter via gruppmedlemskap.
-- Delning till tränare (etapp 3) sker enbart via separata tabeller som
-- spelaren själv aktivt skriver till.
--
-- Sammansatta främmande nycklar (id, user_id) säkerställer att en rad
-- aldrig kan kopplas till en annan användares data.
-- =====================================================================

-- ---------------------------------------------------------------------
-- Hjälpfunktioner
-- ---------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------
-- Profiler
-- Positionskoder anfall: V6, H6, V9, M9, H9, LS (linjespelare), MV (målvakt)
-- Positionskoder försvar: P1, P2, P3, MV
-- Anfall och försvar är helt oberoende av varandra.
-- ---------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  role text not null default 'player' check (role in ('player', 'coach')),
  display_name text not null default '' check (char_length(display_name) <= 60),
  birth_year integer check (birth_year between 1940 and 2100),
  handedness text check (handedness in ('right', 'left')),
  attack_positions text[] not null default '{}',
  attack_primary text,
  defense_positions text[] not null default '{}',
  defense_primary text,
  onboarded_at timestamptz,
  privacy_ack_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint attack_positions_valid
    check (attack_positions <@ array['V6', 'H6', 'V9', 'M9', 'H9', 'LS', 'MV']::text[]),
  constraint defense_positions_valid
    check (defense_positions <@ array['P1', 'P2', 'P3', 'MV']::text[]),
  constraint attack_primary_in_list
    check (attack_primary is null or attack_primary = any (attack_positions)),
  constraint defense_primary_in_list
    check (defense_primary is null or defense_primary = any (defense_positions))
);

create trigger profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- Skapa profil automatiskt när ett konto skapas.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  requested_role text := coalesce(new.raw_user_meta_data ->> 'role', 'player');
begin
  insert into public.profiles (id, display_name, role, privacy_ack_at)
  values (
    new.id,
    left(coalesce(new.raw_user_meta_data ->> 'display_name', ''), 60),
    case when requested_role in ('player', 'coach') then requested_role else 'player' end,
    case when (new.raw_user_meta_data ->> 'privacy_ack') = 'true' then now() else null end
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------
-- Egna situationer (spelarens egna komplement till situationsbanken)
-- Den gemensamma situationsbanken ligger i koden (src/content/situationer).
-- ---------------------------------------------------------------------
create table public.custom_situations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  category text not null check (char_length(category) between 1 and 40),
  title text not null check (char_length(title) between 1 and 120),
  description text check (char_length(description) <= 2000),
  questions text[] not null default '{}' check (cardinality(questions) <= 10),
  my_focus text check (char_length(my_focus) <= 1000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, user_id)
);

create trigger custom_situations_updated_at
  before update on public.custom_situations
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------
-- Spelidentitet (en rad per spelare) + ögonblicksbilder för historik
-- ---------------------------------------------------------------------
create table public.player_identity (
  user_id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  player_type text check (char_length(player_type) <= 2000),          -- Vilken typ av spelare vill jag vara?
  team_contribution text check (char_length(team_contribution) <= 2000), -- Vad vill jag bidra med till laget?
  signature text check (char_length(signature) <= 2000),              -- Vad kännetecknar mitt spel?
  teammate_perception text check (char_length(teammate_perception) <= 2000), -- Hur vill jag uppfattas?
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.identity_snapshots (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  player_type text,
  team_contribution text,
  signature text,
  teammate_perception text,
  strengths text[] not null default '{}',
  captured_at timestamptz not null default now()
);

create index identity_snapshots_user_idx on public.identity_snapshots (user_id, captured_at desc);

-- Spara den tidigare versionen när identiteten ändras, om den hunnit
-- "leva" minst ett dygn. Ger meningsfulla jämförelser utan brus.
create or replace function public.snapshot_identity()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if (old.player_type, old.team_contribution, old.signature, old.teammate_perception)
       is distinct from
     (new.player_type, new.team_contribution, new.signature, new.teammate_perception)
     and old.updated_at < now() - interval '1 day' then
    insert into public.identity_snapshots
      (user_id, player_type, team_contribution, signature, teammate_perception, strengths, captured_at)
    values (
      old.user_id, old.player_type, old.team_contribution, old.signature, old.teammate_perception,
      coalesce((select array_agg(t.text order by t.created_at)
                  from public.player_traits t
                 where t.user_id = old.user_id and t.kind = 'strength' and t.archived_at is null), '{}'),
      old.updated_at
    );
  end if;
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------
-- Styrkor, möjligheter och begränsningar
-- ---------------------------------------------------------------------
create table public.player_traits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  kind text not null check (kind in ('strength', 'opportunity', 'limitation')),
  text text not null check (char_length(text) between 1 and 300),
  note text check (char_length(note) <= 1000),
  archived_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index player_traits_user_idx on public.player_traits (user_id, kind);

create trigger player_traits_updated_at
  before update on public.player_traits
  for each row execute function public.set_updated_at();

create trigger player_identity_snapshot
  before update on public.player_identity
  for each row execute function public.snapshot_identity();

-- ---------------------------------------------------------------------
-- Långsiktiga fokusområden: ett huvudfokus + högst tre kompletterande
-- ---------------------------------------------------------------------
create table public.focus_areas (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  level text not null check (level in ('main', 'complement')),
  area text not null check (area in ('attack', 'defense', 'collaboration', 'mental', 'physical')),
  approach text check (approach in ('strength', 'opportunity', 'limitation')),
  title text not null check (char_length(title) between 1 and 120),
  what text check (char_length(what) <= 2000),  -- VAD vill jag utveckla?
  how text check (char_length(how) <= 2000),    -- HUR ska jag agera?
  why text check (char_length(why) <= 2000),    -- VARFÖR är det viktigt?
  situation_slug text check (char_length(situation_slug) <= 80),
  custom_situation_id uuid,
  started_on date not null default current_date,
  review_on date,
  ended_at timestamptz,
  end_reflection text check (char_length(end_reflection) <= 2000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, user_id),
  foreign key (custom_situation_id, user_id)
    references public.custom_situations (id, user_id) on delete set null (custom_situation_id)
);

create unique index focus_areas_one_active_main
  on public.focus_areas (user_id) where level = 'main' and ended_at is null;
create index focus_areas_user_idx on public.focus_areas (user_id, ended_at);

create trigger focus_areas_updated_at
  before update on public.focus_areas
  for each row execute function public.set_updated_at();

-- Kontrolleras vid transaktionens slut, så att ett byte av huvudfokus
-- (där antalet kompletterande tillfälligt blir fyra) fungerar.
create or replace function public.limit_complement_focus()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.level = 'complement' and new.ended_at is null then
    if (select count(*) from public.focus_areas f
         where f.user_id = new.user_id
           and f.level = 'complement'
           and f.ended_at is null) > 3 then
      raise exception 'Du kan ha högst tre kompletterande fokusområden samtidigt.'
        using errcode = 'P0001';
    end if;
  end if;
  return null;
end;
$$;

create constraint trigger focus_areas_limit_complement
  after insert or update on public.focus_areas
  deferrable initially deferred
  for each row execute function public.limit_complement_focus();

-- Gör ett kompletterande fokus till huvudfokus. Nuvarande huvudfokus blir
-- kompletterande. Körs med anroparens rättigheter (RLS gäller).
create or replace function public.promote_focus(target uuid)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if not exists (
    select 1 from public.focus_areas
     where id = target and user_id = auth.uid() and ended_at is null
  ) then
    raise exception 'Fokusområdet hittades inte.' using errcode = 'P0001';
  end if;
  update public.focus_areas set level = 'complement'
   where user_id = auth.uid() and level = 'main' and ended_at is null and id <> target;
  update public.focus_areas set level = 'main'
   where id = target and user_id = auth.uid();
end;
$$;

-- ---------------------------------------------------------------------
-- Veckans fokus
-- ---------------------------------------------------------------------
create table public.weekly_plans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  week_start date not null check (extract(isodow from week_start) = 1),
  intention text check (char_length(intention) <= 2000),
  look_back text check (char_length(look_back) <= 2000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, week_start),
  unique (id, user_id)
);

create trigger weekly_plans_updated_at
  before update on public.weekly_plans
  for each row execute function public.set_updated_at();

create table public.weekly_plan_items (
  id uuid primary key default gen_random_uuid(),
  plan_id uuid not null,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  focus_area_id uuid,
  situation_slug text check (char_length(situation_slug) <= 80),
  custom_situation_id uuid,
  title text not null check (char_length(title) between 1 and 160),
  how text check (char_length(how) <= 2000),
  position integer not null default 0,
  created_at timestamptz not null default now(),
  foreign key (plan_id, user_id)
    references public.weekly_plans (id, user_id) on delete cascade,
  foreign key (focus_area_id, user_id)
    references public.focus_areas (id, user_id) on delete set null (focus_area_id),
  foreign key (custom_situation_id, user_id)
    references public.custom_situations (id, user_id) on delete set null (custom_situation_id)
);

create index weekly_plan_items_plan_idx on public.weekly_plan_items (plan_id);

-- ---------------------------------------------------------------------
-- Träningar
-- ---------------------------------------------------------------------
create table public.training_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  session_date date not null default current_date,
  content_tags text[] not null default '{}'
    check (content_tags <@ array['attack', 'defense', 'transition', 'physical', 'game', 'other']::text[]),
  focus_area_id uuid,
  situation_slug text check (char_length(situation_slug) <= 80),
  custom_situation_id uuid,
  focus_title text not null check (char_length(focus_title) between 1 and 160),
  intention text check (char_length(intention) <= 2000),
  outcome text check (outcome in ('yes', 'partly', 'no')),
  reflection text check (char_length(reflection) <= 3000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  foreign key (focus_area_id, user_id)
    references public.focus_areas (id, user_id) on delete set null (focus_area_id),
  foreign key (custom_situation_id, user_id)
    references public.custom_situations (id, user_id) on delete set null (custom_situation_id)
);

create index training_sessions_user_idx on public.training_sessions (user_id, session_date desc);

create trigger training_sessions_updated_at
  before update on public.training_sessions
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------
-- Matcher: matchplan + anteckningar + frivillig reflektion
-- ---------------------------------------------------------------------
create table public.matches (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  match_date date not null,
  opponent text not null check (char_length(opponent) between 1 and 80),
  venue text check (venue in ('home', 'away', 'neutral')),
  focus_area_id uuid,
  my_focus text check (char_length(my_focus) <= 2000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, user_id),
  foreign key (focus_area_id, user_id)
    references public.focus_areas (id, user_id) on delete set null (focus_area_id)
);

create index matches_user_idx on public.matches (user_id, match_date desc);

create trigger matches_updated_at
  before update on public.matches
  for each row execute function public.set_updated_at();

create table public.match_notes (
  id uuid primary key default gen_random_uuid(),
  match_id uuid not null,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  category text not null check (category in (
    'opp_patterns',   -- Motståndarens spelmönster och tendenser
    'opp_defense',    -- Motståndarens försvarsspel
    'opp_attack',     -- Motståndarens anfallsspel
    'our_plays',      -- Våra spelstarter
    'teammate_edges', -- Där medspelare har särskilda fördelar
    'my_choices',     -- Egna spelval
    'memo'            -- Personliga minnesanteckningar
  )),
  title text check (char_length(title) <= 80),
  content text not null default '' check (char_length(content) <= 2000),
  linked_note_id uuid,
  situation_slug text check (char_length(situation_slug) <= 80),
  position integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, user_id),
  check (linked_note_id is null or linked_note_id <> id),
  foreign key (match_id, user_id)
    references public.matches (id, user_id) on delete cascade,
  foreign key (linked_note_id, user_id)
    references public.match_notes (id, user_id) on delete set null (linked_note_id)
);

create index match_notes_match_idx on public.match_notes (match_id);

create trigger match_notes_updated_at
  before update on public.match_notes
  for each row execute function public.set_updated_at();

create table public.match_reflections (
  match_id uuid primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  did_well text check (char_length(did_well) <= 2000),
  unsolved text check (char_length(unsolved) <= 2000),
  opponent_insight text check (char_length(opponent_insight) <= 2000),
  take_forward text check (char_length(take_forward) <= 2000),
  focus_area_id uuid,
  focus_outcome text check (focus_outcome in ('yes', 'partly', 'no')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  foreign key (match_id, user_id)
    references public.matches (id, user_id) on delete cascade,
  foreign key (focus_area_id, user_id)
    references public.focus_areas (id, user_id) on delete set null (focus_area_id)
);

create trigger match_reflections_updated_at
  before update on public.match_reflections
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------
-- Varsamma påminnelser som spelaren kan avfärda
-- ---------------------------------------------------------------------
create table public.nudge_dismissals (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  nudge_key text not null check (char_length(nudge_key) <= 120),
  dismissed_at timestamptz not null default now(),
  primary key (user_id, nudge_key)
);

-- =====================================================================
-- Behörigheter och Row Level Security
-- =====================================================================

-- Anonyma besökare får ingenting.
revoke all on all tables in schema public from anon;
revoke all on all functions in schema public from anon;
revoke all on all tables in schema public from authenticated;

-- Profiler: spelaren kan läsa och uppdatera vissa kolumner i sin egen profil.
-- Rollen kan inte ändras av användaren själv.
grant select on public.profiles to authenticated;
grant update (display_name, birth_year, handedness, attack_positions, attack_primary,
              defense_positions, defense_primary, onboarded_at, privacy_ack_at)
  on public.profiles to authenticated;

alter table public.profiles enable row level security;
create policy "Egen profil – läsa" on public.profiles
  for select to authenticated using (id = (select auth.uid()));
create policy "Egen profil – uppdatera" on public.profiles
  for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

-- Identitetshistorik: skrivs bara av trigger, spelaren kan läsa sin egen.
grant select on public.identity_snapshots to authenticated;
alter table public.identity_snapshots enable row level security;
create policy "Egna ögonblicksbilder – läsa" on public.identity_snapshots
  for select to authenticated using (user_id = (select auth.uid()));

-- Övriga spelartabeller: full CRUD endast för ägaren.
do $$
declare
  t text;
begin
  foreach t in array array[
    'custom_situations', 'player_identity', 'player_traits', 'focus_areas',
    'weekly_plans', 'weekly_plan_items', 'training_sessions',
    'matches', 'match_notes', 'match_reflections', 'nudge_dismissals'
  ] loop
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
    execute format('alter table public.%I enable row level security', t);
    execute format(
      'create policy "Endast ägaren" on public.%I for all to authenticated '
      'using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()))', t);
  end loop;
end;
$$;

-- =====================================================================
-- Export och radering av egen data
-- =====================================================================

-- Exporterar all data som tillhör den inloggade användaren. Körs med
-- anroparens rättigheter, så RLS gäller fullt ut.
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
    'custom_situations', coalesce((select jsonb_agg(to_jsonb(c) order by c.created_at) from public.custom_situations c where c.user_id = auth.uid()), '[]'::jsonb)
  );
$$;

grant execute on function public.export_my_data() to authenticated;
revoke all on function public.promote_focus(uuid) from public, anon;
grant execute on function public.promote_focus(uuid) to authenticated;

-- Raderar den inloggade användarens konto. All data försvinner via
-- "on delete cascade" från auth.users.
create or replace function public.delete_my_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
begin
  if uid is null then
    raise exception 'Inte inloggad';
  end if;
  delete from auth.users where id = uid;
end;
$$;

revoke all on function public.delete_my_account() from public;
grant execute on function public.delete_my_account() to authenticated;

-- Interna triggerfunktioner ska inte kunna anropas via API:t.
revoke all on function public.handle_new_user() from public, anon, authenticated;
revoke all on function public.snapshot_identity() from public, anon, authenticated;
