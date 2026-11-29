-- =====================================================================
-- Etapp 3, första delen: lag och tränare
--
-- Princip: tränaren får INGA läsrättigheter till spelarens tabeller.
--   * Tränaren (profiles.role = 'coach') skapar en grupp och får en kod.
--   * Spelaren går med med koden och väljer själv vad som delas:
--     aktivitet (antal träningar/matcher), fokus (rubriker) och samarbeten.
--   * Tränaren läser spelardata bara via group_overview(), som kontrollerar
--     att anroparen är gruppens tränare och bara returnerar det spelaren
--     valt att dela – just nu. Stänger spelaren av delningen eller lämnar
--     gruppen syns ingenting längre.
--   * Gruppmedlemmar ser inte varandra.
-- =====================================================================

create table public.groups (
  id uuid primary key default gen_random_uuid(),
  coach_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 40),
  -- 8 tecken utan lättförväxlade tecken (0/O, 1/I/L).
  invite_code text not null unique check (invite_code ~ '^[A-HJKMNP-Z2-9]{8}$'),
  created_at timestamptz not null default now()
);
create index groups_coach_idx on public.groups (coach_id);

create table public.group_members (
  group_id uuid not null references public.groups (id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  display_name text not null check (char_length(display_name) between 1 and 40),
  share_activity boolean not null default true,
  share_focus boolean not null default false,
  share_plays boolean not null default false,
  joined_at timestamptz not null default now(),
  primary key (group_id, user_id)
);
create index group_members_user_idx on public.group_members (user_id);

-- "Jag vill ha återkoppling" – högst en öppen per spelare och grupp.
create table public.feedback_requests (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null,
  user_id uuid not null default auth.uid(),
  message text check (char_length(message) <= 300),
  created_at timestamptz not null default now(),
  resolved_at timestamptz,
  foreign key (group_id, user_id) references public.group_members (group_id, user_id) on delete cascade
);
create unique index feedback_one_open_idx on public.feedback_requests (group_id, user_id) where resolved_at is null;

-- ---------------------------------------------------------------------
-- Hjälpfunktioner för reglerna (security definer så att reglerna inte
-- refererar till varandra i en evig loop). Svarar bara ja/nej om den
-- inloggade användaren själv.
-- ---------------------------------------------------------------------
create or replace function public.is_group_coach(gid uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.groups g where g.id = gid and g.coach_id = (select auth.uid()));
$$;

create or replace function public.is_group_member(gid uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.group_members m where m.group_id = gid and m.user_id = (select auth.uid()));
$$;

-- ---------------------------------------------------------------------
-- Rättigheter och regler
-- ---------------------------------------------------------------------
revoke all on public.groups, public.group_members, public.feedback_requests from anon, authenticated;

-- Grupper: tränaren hanterar sina egna. Medlemmar ser gruppens namn.
grant select, delete on public.groups to authenticated;
grant insert (name, invite_code), update (name, invite_code) on public.groups to authenticated;
alter table public.groups enable row level security;
create policy "Grupper – läsa" on public.groups
  for select to authenticated
  using (coach_id = (select auth.uid()) or public.is_group_member(id));
create policy "Grupper – skapa (bara tränare)" on public.groups
  for insert to authenticated
  with check (
    coach_id = (select auth.uid())
    and exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'coach')
  );
create policy "Grupper – ändra" on public.groups
  for update to authenticated
  using (coach_id = (select auth.uid())) with check (coach_id = (select auth.uid()));
create policy "Grupper – radera" on public.groups
  for delete to authenticated
  using (coach_id = (select auth.uid()));

-- Medlemskap: man går med via join_group(). Spelaren ändrar sina egna
-- delningsval och kan lämna. Tränaren ser sina gruppers medlemmar och kan
-- ta bort någon, men kan inte ändra spelarens val.
grant select, delete on public.group_members to authenticated;
grant update (display_name, share_activity, share_focus, share_plays) on public.group_members to authenticated;
alter table public.group_members enable row level security;
create policy "Medlemskap – läsa" on public.group_members
  for select to authenticated
  using (user_id = (select auth.uid()) or public.is_group_coach(group_id));
create policy "Medlemskap – ändra egna val" on public.group_members
  for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "Medlemskap – lämna eller ta bort" on public.group_members
  for delete to authenticated
  using (user_id = (select auth.uid()) or public.is_group_coach(group_id));

-- Återkoppling: spelaren ber om och kan ta tillbaka. Tränaren markerar som klar.
grant select, delete on public.feedback_requests to authenticated;
grant insert (group_id, message), update (resolved_at) on public.feedback_requests to authenticated;
alter table public.feedback_requests enable row level security;
create policy "Återkoppling – läsa" on public.feedback_requests
  for select to authenticated
  using (user_id = (select auth.uid()) or public.is_group_coach(group_id));
create policy "Återkoppling – be om" on public.feedback_requests
  for insert to authenticated
  with check (user_id = (select auth.uid()));
create policy "Återkoppling – markera klar (tränaren)" on public.feedback_requests
  for update to authenticated
  using (public.is_group_coach(group_id)) with check (public.is_group_coach(group_id));
create policy "Återkoppling – ta tillbaka" on public.feedback_requests
  for delete to authenticated
  using (user_id = (select auth.uid()));

-- ---------------------------------------------------------------------
-- Gå med i en grupp med kod
-- ---------------------------------------------------------------------
create or replace function public.join_group(
  code text,
  member_name text default null,
  activity boolean default true,
  focus boolean default false,
  plays boolean default false
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
  clean text := upper(regexp_replace(coalesce(code, ''), '[^A-Za-z0-9]', '', 'g'));
  shown text := btrim(coalesce(member_name, ''));
  gid uuid;
  owner uuid;
begin
  if uid is null then
    raise exception 'Inte inloggad.' using errcode = '42501';
  end if;
  select g.id, g.coach_id into gid, owner from public.groups g where g.invite_code = clean;
  if gid is null then
    raise exception 'Ingen grupp har den koden.' using errcode = 'P0002';
  end if;
  if owner = uid then
    raise exception 'Du är tränare för den här gruppen.' using errcode = 'P0001';
  end if;
  if shown = '' then
    select btrim(p.display_name) into shown from public.profiles p where p.id = uid;
  end if;
  shown := left(coalesce(nullif(shown, ''), 'Spelare'), 40);

  insert into public.group_members as m (group_id, user_id, display_name, share_activity, share_focus, share_plays)
  values (gid, uid, shown, coalesce(activity, true), coalesce(focus, false), coalesce(plays, false))
  on conflict (group_id, user_id) do update
    set display_name = excluded.display_name,
        share_activity = excluded.share_activity,
        share_focus = excluded.share_focus,
        share_plays = excluded.share_plays;
  return gid;
end;
$$;

-- ---------------------------------------------------------------------
-- Tränarens översikt. Returnerar ingenting om anroparen inte är gruppens
-- tränare. Varje del är null om spelaren inte delar den.
-- ---------------------------------------------------------------------
create or replace function public.group_overview(gid uuid)
returns table (
  user_id uuid,
  display_name text,
  joined_at timestamptz,
  share_activity boolean,
  share_focus boolean,
  share_plays boolean,
  trainings_this_week integer,
  matches_this_week integer,
  last_active date,
  has_week_plan boolean,
  focus jsonb,
  plays jsonb
)
language sql
stable
security definer
set search_path = ''
as $$
  with week as (
    select d as today, d - (extract(isodow from d)::int - 1) as monday
      from (select (now() at time zone 'Europe/Stockholm')::date as d) x
  )
  select
    m.user_id,
    m.display_name,
    m.joined_at,
    m.share_activity,
    m.share_focus,
    m.share_plays,
    case when m.share_activity then (
      select count(*)::int from public.training_sessions t
       where t.user_id = m.user_id and t.session_date between w.monday and w.today
    ) end,
    case when m.share_activity then (
      select count(*)::int from public.matches x
       where x.user_id = m.user_id and x.match_date between w.monday and w.today
    ) end,
    case when m.share_activity then (
      select max(d) from (
        select max(t.session_date) as d from public.training_sessions t where t.user_id = m.user_id and t.session_date <= w.today
        union all
        select max(x.match_date) from public.matches x where x.user_id = m.user_id and x.match_date <= w.today
      ) a
    ) end,
    case when m.share_activity then exists (
      select 1 from public.weekly_plans p where p.user_id = m.user_id and p.week_start = w.monday
    ) end,
    case when m.share_focus then jsonb_build_object(
      'main', (
        select jsonb_build_object('title', f.title, 'area', f.area, 'started_on', f.started_on)
          from public.focus_areas f
         where f.user_id = m.user_id and f.level = 'main' and f.ended_at is null
         limit 1
      ),
      'complements', coalesce((
        select jsonb_agg(jsonb_build_object('title', f.title, 'area', f.area) order by f.created_at)
          from public.focus_areas f
         where f.user_id = m.user_id and f.level = 'complement' and f.ended_at is null
      ), '[]'::jsonb)
    ) end,
    case when m.share_plays then coalesce((
      select jsonb_agg(jsonb_build_object(
               'shirt_number', tm.shirt_number,
               'name', tm.name,
               'position', tm.position,
               'role', tm.role,
               'plays', (
                 select jsonb_agg(jsonb_build_object('name', pl.name, 'status', pl.status)
                                  order by case pl.status when 'works' then 0 else 1 end, pl.name)
                   from public.teammate_plays pl
                  where pl.teammate_id = tm.id and pl.status in ('works', 'testing')
               ))
             order by tm.shirt_number nulls last, tm.name)
        from public.teammates tm
       where tm.user_id = m.user_id
         and exists (select 1 from public.teammate_plays pl where pl.teammate_id = tm.id and pl.status in ('works', 'testing'))
    ), '[]'::jsonb) end
  from public.group_members m
  cross join week w
  where m.group_id = gid
    and exists (select 1 from public.groups g where g.id = gid and g.coach_id = (select auth.uid()))
  order by lower(m.display_name);
$$;

revoke all on function public.is_group_coach(uuid) from public, anon;
revoke all on function public.is_group_member(uuid) from public, anon;
revoke all on function public.join_group(text, text, boolean, boolean, boolean) from public, anon;
revoke all on function public.group_overview(uuid) from public, anon;
grant execute on function public.is_group_coach(uuid) to authenticated;
grant execute on function public.is_group_member(uuid) to authenticated;
grant execute on function public.join_group(text, text, boolean, boolean, boolean) to authenticated;
grant execute on function public.group_overview(uuid) to authenticated;

-- ---------------------------------------------------------------------
-- Export: grupper man leder, medlemskap (med delningsval) och återkoppling.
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
        order by tm.shirt_number nulls last, tm.created_at) from public.teammates tm where tm.user_id = auth.uid()), '[]'::jsonb),
    'group_memberships', coalesce((select jsonb_agg(to_jsonb(gm) || jsonb_build_object(
        'group_name', (select g.name from public.groups g where g.id = gm.group_id),
        'feedback_requests', coalesce((select jsonb_agg(to_jsonb(fr) order by fr.created_at) from public.feedback_requests fr
                                        where fr.group_id = gm.group_id and fr.user_id = gm.user_id), '[]'::jsonb))
        order by gm.joined_at) from public.group_members gm where gm.user_id = auth.uid()), '[]'::jsonb),
    'groups_coached', coalesce((select jsonb_agg(to_jsonb(g) order by g.created_at) from public.groups g where g.coach_id = auth.uid()), '[]'::jsonb)
  );
$$;
