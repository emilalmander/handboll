-- =====================================================================
-- GAMEPLAN – testdata för lokal utveckling
--
-- Skapar testkonton (lösenord: gameplan123):
--   spelare@gameplan.test  – "Alex", vänsterhänt högernia, med ifylld plan.
--                             Med i tränarens grupp och delar allt.
--   annan@gameplan.test    – "Sam", används för att kontrollera att data
--                             inte läcker mellan konton (inte med i någon grupp)
--   tranare@gameplan.test  – "Kim", tränare för gruppen "F13 Testlaget"
--                             (kod TEST-2345)
--   tranare2@gameplan.test – "Robin", tränare utan grupper (för integritetstester)
--
-- Körs automatiskt vid `npx supabase db reset`. Använd aldrig i produktion.
-- =====================================================================

do $$
declare
  alex uuid := '11111111-1111-4111-8111-111111111111';
  sam uuid := '22222222-2222-4222-8222-222222222222';
  kim uuid := '33333333-3333-4333-8333-333333333333';
  robin uuid := '44444444-4444-4444-8444-444444444444';
  test_group uuid := '55555555-5555-4555-8555-555555555555';
  monday date := date_trunc('week', current_date)::date;
  main_focus uuid := gen_random_uuid();
  comp_attack uuid := gen_random_uuid();
  comp_mental uuid := gen_random_uuid();
  old_focus uuid := gen_random_uuid();
  plan_id uuid := gen_random_uuid();
  last_plan uuid := gen_random_uuid();
  next_match uuid := gen_random_uuid();
  past_match uuid := gen_random_uuid();
  play_a uuid := gen_random_uuid();
  play_b uuid := gen_random_uuid();
  u record;
begin
  for u in
    select * from (values
      (alex, 'spelare@gameplan.test', 'Alex'),
      (sam, 'annan@gameplan.test', 'Sam'),
      (kim, 'tranare@gameplan.test', 'Kim'),
      (robin, 'tranare2@gameplan.test', 'Robin')
    ) as t(id, email, name)
  loop
    insert into auth.users (
      instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
      raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
      confirmation_token, recovery_token, email_change_token_new, email_change,
      email_change_token_current, phone_change, phone_change_token, reauthentication_token
    ) values (
      '00000000-0000-0000-0000-000000000000', u.id, 'authenticated', 'authenticated', u.email,
      extensions.crypt('gameplan123', extensions.gen_salt('bf')), now(),
      '{"provider":"email","providers":["email"]}',
      jsonb_build_object('display_name', u.name, 'privacy_ack', 'true'),
      now() - interval '90 days', now(),
      '', '', '', '', '', '', '', ''
    );
    insert into auth.identities (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
    values (
      gen_random_uuid(), u.id, u.id::text,
      jsonb_build_object('sub', u.id::text, 'email', u.email, 'email_verified', true),
      'email', now(), now(), now()
    );
  end loop;

  -- ---------------------------------------------------------- Alex
  update public.profiles set
    birth_year = 2008,
    handedness = 'left',
    attack_positions = array['H9', 'H6'],
    attack_primary = 'H9',
    defense_positions = array['P2', 'P3'],
    defense_primary = 'P2',
    onboarded_at = now() - interval '90 days'
  where id = alex;

  insert into public.player_identity (user_id, player_type, team_contribution, signature, teammate_perception, updated_at)
  values (
    alex,
    'En spelare som vågar ta ansvar i avgörande lägen och som skapar lägen för andra.',
    'Mål och avlastning från distans, och ett försvar som pratar.',
    'Ett hårt skott och att jag hittar linjespelaren.',
    'Som någon man kan lita på – även när det går tungt.',
    now() - interval '40 days'
  );

  insert into public.identity_snapshots (user_id, player_type, team_contribution, signature, teammate_perception, strengths, captured_at)
  values (
    alex,
    'En skytt som gör mål.',
    'Mål.',
    'Hårt skott.',
    'Som en bra skytt.',
    array['Skott från distans'],
    now() - interval '85 days'
  );

  insert into public.player_traits (user_id, kind, text, created_at) values
    (alex, 'strength', 'Skott från distans', now() - interval '85 days'),
    (alex, 'strength', 'Ser linjespelaren', now() - interval '40 days'),
    (alex, 'opportunity', 'Använda skotthotet för att skapa genombrott', now() - interval '40 days'),
    (alex, 'limitation', 'Fotarbete i sidled i försvaret', now() - interval '40 days');

  insert into public.focus_areas (id, user_id, level, area, approach, title, what, how, why, situation_slug, started_on, review_on, ended_at, end_reflection, created_at) values
    (old_focus, alex, 'main', 'attack', 'strength', 'Skott från distans i rätt läge',
      'Välja rätt läge för mina distansskott.',
      'Skjuta när försvararen ligger lågt, spela vidare när den kliver.',
      'Mina skott är ett av mina största vapen men jag tar ibland fel läge.',
      'skjuta-eller-spela', current_date - 85, null, now() - interval '42 days',
      'Jag tar bättre beslut nu. Nästa steg är att använda skotthotet till genombrott.',
      now() - interval '85 days'),
    (main_focus, alex, 'main', 'defense', 'limitation', 'Aktivt fotarbete som 2:a',
      'Följa med i sidled utan att tappa balansen.',
      'Korta snabba steg, låg tyngdpunkt, inte korsa fötterna.',
      'Jag blir passerad för lätt och det begränsar mig i försvaret.',
      'p2-fotarbete-sidled', current_date - 40, current_date + 20, null, null,
      now() - interval '40 days'),
    (comp_attack, alex, 'complement', 'attack', 'opportunity', 'Skottfint till genombrott',
      'Använda mitt skotthot för att komma förbi när försvararen kliver.',
      'Skottfint när försvararen kliver mot skottarmen, sedan gå på insidan.',
      'Försvarare respekterar mitt skott – det kan jag använda.',
      'h9-forsvarare-kliver-hogt', current_date - 40, null, null, null,
      now() - interval '40 days'),
    (comp_mental, alex, 'complement', 'mental', 'strength', 'Kommunicera tydligare i försvaret',
      'Prata mer och tydligare med 1:an och 3:an.',
      'Säga namn och korta ord som "jag tar" och "byt".',
      'Vi tappar spelare vid överlämningar när ingen pratar.',
      'kommunicera-i-forsvaret', current_date - 20, null, null, null,
      now() - interval '20 days');

  -- Förra veckans och den här veckans plan
  insert into public.weekly_plans (id, user_id, week_start, intention, look_back, created_at)
  values (last_plan, alex, monday - 7, 'Fokus på fotarbetet, även i uppvärmningen.', null, now() - interval '8 days');
  insert into public.weekly_plan_items (plan_id, user_id, focus_area_id, situation_slug, title, how, position) values
    (last_plan, alex, main_focus, 'p2-fotarbete-sidled', 'Aktivt fotarbete som 2:a', 'Inte korsa fötterna.', 0);

  insert into public.weekly_plans (id, user_id, week_start, intention, look_back, created_at)
  values (plan_id, alex, monday,
    'Fortsätta med fotarbetet och testa skottfinten när vi kör anfall.',
    'Fotarbetet går bättre när jag tänker på det i uppvärmningen.', now() - interval '1 day');
  insert into public.weekly_plan_items (plan_id, user_id, focus_area_id, situation_slug, title, how, position) values
    (plan_id, alex, main_focus, 'p2-fotarbete-sidled', 'Aktivt fotarbete som 2:a', 'Låg tyngdpunkt i varje försvarsövning.', 0),
    (plan_id, alex, comp_attack, 'h9-forsvarare-kliver-hogt', 'Skottfint till genombrott', 'Testa minst tre gånger per träning när vi kör anfall.', 1);

  -- Träningar
  insert into public.training_sessions (user_id, session_date, content_tags, focus_area_id, situation_slug, focus_title, intention, outcome, reflection, created_at) values
    (alex, current_date - 9, array['defense'], main_focus, 'p2-fotarbete-sidled', 'Aktivt fotarbete som 2:a', 'Inte korsa fötterna.', 'yes', 'Märkte att jag korsar fötterna när jag blir trött.', now() - interval '9 days'),
    (alex, current_date - 7, array['attack'], comp_attack, 'h9-forsvarare-kliver-hogt', 'Skottfint till genombrott', 'Skottfint när försvararen kliver.', 'partly', 'Fick två lägen. Det ena gick bra.', now() - interval '7 days'),
    (alex, current_date - 4, array['attack', 'game'], comp_mental, 'kommunicera-i-forsvaret', 'Kommunicera tydligare i försvaret', 'Säga namn.', 'no', null, now() - interval '4 days'),
    (alex, current_date - 2, array['defense', 'game'], main_focus, 'p2-fotarbete-sidled', 'Aktivt fotarbete som 2:a', 'Låg tyngdpunkt.', 'yes', 'Bättre i spelet än i övningarna.', now() - interval '2 days');

  -- Kommande match med matchplan
  insert into public.matches (id, user_id, match_date, opponent, venue, focus_area_id, my_focus)
  values (next_match, alex, current_date + 3, 'IK Norrsken', 'away', main_focus,
    'Aktiva fötter i försvaret och våga skottfinten när 2:an kliver.');
  insert into public.match_notes (id, match_id, user_id, category, title, content, position) values
    (play_a, next_match, alex, 'our_plays', 'Spelstart "Blå"', 'Växel V9–M9, linjespelaren spärrar för H9.', 0),
    (play_b, next_match, alex, 'our_plays', 'Spelstart "Röd"', 'V6 löper in, två linjespelare.', 1);
  insert into public.match_notes (match_id, user_id, category, title, content, linked_note_id, position) values
    (next_match, alex, 'opp_patterns', null, 'Spelar mycket rundgång och anfallen kommer ofta mot vår högertrea.', null, 0),
    (next_match, alex, 'opp_defense', null, '6–0 där 2:orna kliver högt mot niorna.', null, 0),
    (next_match, alex, 'teammate_edges', null, 'Vår vänsternia har goda möjligheter att vinna en mot en mot deras 2:a.', play_a, 0),
    (next_match, alex, 'my_choices', null, 'När 2:an kliver högt: skottfint och gå på insidan.', null, 0);

  -- Spelad match med reflektion
  insert into public.matches (id, user_id, match_date, opponent, venue, focus_area_id, my_focus, created_at)
  values (past_match, alex, current_date - 5, 'HK Kustvågen', 'home', main_focus, 'Låg tyngdpunkt i försvaret.', now() - interval '7 days');
  insert into public.match_notes (match_id, user_id, category, content, position) values
    (past_match, alex, 'opp_attack', 'Snabba kontringar via deras vänstersexa.', 0);
  insert into public.match_reflections (match_id, user_id, did_well, unsolved, opponent_insight, take_forward, focus_area_id, focus_outcome)
  values (past_match, alex,
    'Bra fotarbete första halvlek. Två bra inspel till linjen.',
    'Deras mittnia kom förbi mig två gånger när jag klev för långt.',
    'Deras kontringar startar alltid via målvaktens långa utkast.',
    'Kliva med kontroll – inte för långt.',
    main_focus, 'partly');

  -- Samarbeten (påhittade medspelare – bara nummer och förnamn behövs)
  with tm as (
    insert into public.teammates (user_id, shirt_number, name, position, handedness, role) values
      (alex, 6, 'Vera', 'M9', 'right', 'Genombrottsspelare'),
      (alex, 3, 'Ines', 'LS', null, 'Mittsex'),
      (alex, 11, null, 'H6', 'left', null)
    returning id, shirt_number
  )
  insert into public.teammate_plays (user_id, teammate_id, name, note, status, created_at)
  select alex, tm.id, p.name, p.note, p.status, now() - (p.days || ' days')::interval
  from tm
  join (values
    (6, 'Wanne', 'Jag drar ut min försvarare, Vera går i luckan.', 'works', 30),
    (6, 'Aranäs', null, 'testing', 6),
    (6, 'Hjarup', 'Signal: knuten hand.', 'dropped', 40),
    (3, 'Hjarup', 'Ines spärrar min 2:a, jag går på insidan.', 'works', 25),
    (3, 'Dansk', null, 'testing', 3),
    (11, 'Kantinlopp', 'Jag fintar skott, passar ut till kanten.', 'testing', 8)
  ) as p(nr, name, note, status, days) on p.nr = tm.shirt_number;

  insert into public.play_tries (user_id, play_id, tried_on, context, outcome, note)
  select alex, pl.id, current_date - t.days, t.context, t.outcome, t.note
  from public.teammate_plays pl
  join public.teammates tm on tm.id = pl.teammate_id
  join (values
    (6, 'Wanne', 20, 'training', 'good', null),
    (6, 'Wanne', 12, 'training', 'good', null),
    (6, 'Wanne', 5, 'match', 'good', 'Två mål på den.'),
    (6, 'Hjarup', 30, 'training', 'bad', 'Kom aldrig loss.'),
    (6, 'Hjarup', 28, 'match', 'bad', null),
    (3, 'Hjarup', 9, 'training', 'good', null),
    (3, 'Hjarup', 5, 'match', 'mixed', 'Funkade en gång av tre.'),
    (11, 'Kantinlopp', 2, 'training', 'mixed', null)
  ) as t(nr, name, days, context, outcome, note) on t.nr = tm.shirt_number and t.name = pl.name
  where pl.user_id = alex;

  -- ---------------------------------------------------------- Sam (används i läcktester)
  update public.profiles set
    birth_year = 2006,
    handedness = 'right',
    attack_positions = array['LS'],
    attack_primary = 'LS',
    defense_positions = array['P3'],
    defense_primary = 'P3',
    onboarded_at = now() - interval '30 days'
  where id = sam;

  insert into public.player_identity (user_id, player_type) values (sam, 'HEMLIGT: Sams privata identitet');
  insert into public.player_traits (user_id, kind, text) values (sam, 'limitation', 'HEMLIGT: Sams begränsning');
  insert into public.focus_areas (user_id, level, area, title) values (sam, 'main', 'defense', 'HEMLIGT: Sams huvudfokus');
  with tm as (
    insert into public.teammates (user_id, shirt_number, name) values (sam, 7, 'HEMLIGT: Sams medspelare')
    returning id
  )
  insert into public.teammate_plays (user_id, teammate_id, name) select sam, tm.id, 'HEMLIGT: Sams samarbete' from tm;

  -- ---------------------------------------------------------- Tränare
  -- Tränarrollen kan bara ges av den som driver tjänsten (som här, med SQL).
  update public.profiles set role = 'coach', onboarded_at = now() - interval '60 days' where id in (kim, robin);
  insert into public.groups (id, coach_id, name, invite_code) values (test_group, kim, 'F13 Testlaget', 'TEST2345');
  insert into public.group_members (group_id, user_id, display_name, share_activity, share_focus, share_plays, joined_at)
  values (test_group, alex, 'Alex #10', true, true, true, now() - interval '20 days');
  insert into public.feedback_requests (group_id, user_id, message, created_at)
  values (test_group, alex, 'Kan vi prata om när jag ska gå på kanten i stället för att skjuta?', now() - interval '1 day');
  -- En tidigare, besvarad begäran (historik).
  insert into public.feedback_requests (group_id, user_id, message, created_at, resolved_at, reply, replied_at)
  values (test_group, alex, 'Hur kan jag bli bättre på att kliva som 2:a?', now() - interval '12 days',
    now() - interval '11 days', 'Bra fråga! Titta på nians fötter, inte på bollen. Vi kör det på torsdag.', now() - interval '11 days');
end;
$$;
