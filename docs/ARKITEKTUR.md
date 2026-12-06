# GAMEPLAN – arkitektur

## Översikt

```
Webbläsare (mobil först, PWA)
   │  Server Components + Server Actions (inget API-lager att underhålla)
   ▼
Next.js 16 på Vercel ── proxy.ts förnyar sessionen, skickar utloggade till /logga-in
   │  @supabase/ssr – alltid med användarens egen session
   ▼
Supabase: Postgres + Auth
   └─ Row Level Security på varje tabell (endast ägaren)
```

| Val | Varför |
|---|---|
| **Next.js 16, App Router** | Server Components läser data direkt; Server Actions för alla ändringar. `cacheComponents` är avstängt – allt är personligt och ska renderas per request. |
| **TypeScript + Zod** | Typer från databasen (`npm run db:types`) och validering av all indata på servern. |
| **Tailwind CSS 4** | Designsystemet finns som tokens i `src/app/globals.css`. Gemensamma komponenter i `src/components/ui.tsx`. |
| **Supabase** | Postgres med RLS, inbyggd autentisering, EU-hosting möjlig. Ingen service-nyckel används i appen. |

## Kodstruktur

```
src/
├── app/
│   ├── page.tsx                 Startsida för utloggade
│   ├── (auth)/                  Logga in, skapa konto, glömt lösenord
│   ├── auth/callback/           Länkar från bekräftelse-/återställningsmejl
│   ├── kom-igang/               Introduktion (profil och positioner)
│   ├── om-dina-data/            Information om databehandling
│   └── (app)/                   Inloggad app med navigation
│       ├── hem/                 Startsida: fokus + Träning/Match
│       ├── traning/             Välj fokus, dagens fokus, efterreflektion
│       ├── match/               Matcher, matchplan, matchreflektion
│       ├── plan/                Identitet, egenskaper, fokusområden
│       ├── vecka/               Veckans fokus
│       ├── historik/            Tidslinje och jämförelser
│       ├── situationer/         Situationsbank + egna situationer
│       └── profil/              Profil, export, radering
├── components/                  Återanvändbara komponenter
├── content/situationer/         Situationsbanken (redigeras i kod)
├── lib/
│   ├── actions/                 Server Actions (all skrivning)
│   ├── data/                    Läsfunktioner (Data Access Layer)
│   ├── coach/questions.ts       Frågemotorn (följdfrågor)
│   ├── nudges.ts                Varsamma påminnelser
│   ├── auth.ts                  Session och profil
│   └── supabase/                Klienter för server och proxy
└── proxy.ts
supabase/
├── migrations/                  Databasschema + RLS
└── seed.sql                     Testdata (endast lokalt)
tests/
├── unit/                        Enhetstester
└── rls/                         Integritetstester mot databasen
scripts/e2e-smoke.mjs            Helhetstest i webbläsaren
```

## Datamodell

Alla tabeller har `user_id` (eller `id` för profiler) kopplat till `auth.users` med `on delete cascade`.

| Tabell | Innehåll |
|---|---|
| `profiles` | Namn, födelseår, spelhand, roll (`player`/`coach`), positioner i anfall och försvar (oberoende listor + primär). Skapas automatiskt vid registrering. |
| `player_identity` | Spelidentiteten – fyra svar. |
| `identity_snapshots` | Tidigare versioner av identiteten + dåvarande styrkor (skrivs av trigger). |
| `player_traits` | Styrkor, möjligheter, begränsningar. Arkiveras i stället för att raderas. |
| `focus_areas` | Huvud-/kompletterande fokus med område, inriktning, VAD/HUR/VARFÖR, koppling till situation, utvärderingsdatum, avslut och avslutande reflektion. |
| `weekly_plans` + `weekly_plan_items` | Veckans riktning (en per vecka) och valda fokus med "hur". |
| `training_sessions` | Träningens innehåll, valt fokus, avsikt, utfall (ja/delvis/nej) och reflektion. |
| `matches` + `match_notes` + `match_reflections` | Match, egen matchplan i sju kategorier (anteckningar kan länkas till spelstarter) och frivillig reflektion. |
| `custom_situations` | Spelarens egna situationer. |
| `nudge_dismissals` | Avfärdade påminnelser (för att inte tjata). |
| `teammates` | Spelarens egna anteckningar om medspelare i samarbeten: nummer och/eller förnamn, position, spelhand, typ av spelare. Inte konton – syns bara för ägaren. |
| `teammate_plays` | Samarbeten med en medspelare (t.ex. "Wanne") med anteckning och status: `testing` (testar), `works` (funkar) eller `dropped` (borttaget, sparas som minne). |
| `play_tries` | Försök med ett samarbete: datum, träning/match, utfall (`good`/`mixed`/`bad`), kort anteckning. Kan vara kopplat till en träning (`training_sessions.teammate_play_id`) – utvärderingen blir då ett försök, högst ett per träning. |

Regler som databasen själv upprätthåller:

- Högst **ett** aktivt huvudfokus (unikt delindex) och högst **tre** kompletterande (uppskjuten constraint-trigger, så att byte av huvudfokus fungerar i en transaktion via `promote_focus`).
- Giltiga positionskoder per sida, och primär position måste finnas i listan.
- Sammansatta främmande nycklar `(id, user_id)` – en rad kan aldrig kopplas till någon annans data.
- Längdbegränsningar på all fritext.
- En medspelare måste ha nummer (0–99) eller namn.

Databasfunktioner: `export_my_data()` (körs med användarens rättigheter), `delete_my_account()` (raderar bara den inloggades konto), `promote_focus(target)`.

## Frågemotorn och AI (etapp 2)

`src/lib/coach/questions.ts` exporterar `followUpQuestions(context) → string[]`. I etapp 1 är den regelbaserad och följer produktens prioritering: förtydliga → fördjupa → (exempel finns i situationsbanken). Den anropas från `ReflectiveTextarea`, som visar högst tre frågor efter en paus i skrivandet.

Så kopplas AI in:

1. Skapa en Server Action, t.ex. `src/lib/actions/coach.ts`, som tar emot `QuestionContext` och anropar en AI-tjänst. API-nyckeln läses från en servervariabel (t.ex. `ANTHROPIC_API_KEY`) – **aldrig** med `NEXT_PUBLIC_`-prefix.
2. Bygg prompten av: spelarens positioner och spelhand, aktuella fokus, relevant situation ur banken och spelarens text. Instruera modellen att bara ställa frågor (en huvudfråga + 1–3 följdfrågor), att presentera förslag som möjligheter och att inte hitta på tekniska råd.
3. Låt `ReflectiveTextarea` anropa actionen (med den regelbaserade motorn som reserv om AI inte svarar).
4. Fundera på dataminimering: skicka så lite personlig information som möjligt, och informera om det på `/om-dina-data`.

## Etapp 3 – lag och tränare (första delen byggd)

Grundprincip: **tränaren får aldrig läsrättigheter till spelarens tabeller.** Inga befintliga RLS-regler har ändrats.
Migrering: `supabase/migrations/20261129140000_lag_och_tranare.sql`.

| Tabell / funktion | Syfte |
|---|---|
| `groups` (id, coach_id, name, invite_code) | Tränaren skapar en grupp och får en kod på 8 tecken (inga lättförväxlade tecken). Bara konton med rollen `coach` kan skapa grupper. Tränaren och gruppens medlemmar ser gruppens namn. |
| `group_members` (group_id, user_id, display_name, share_activity, share_focus, share_plays, joined_at) | Spelaren går med via `join_group(code, …)` och väljer själv vad som delas. Spelaren ändrar sina val och kan lämna. Tränaren ser medlemmarna och kan ta bort någon, men kan inte ändra spelarens val. Medlemmar ser inte varandra. |
| `feedback_requests` (group_id, user_id, message, created_at, resolved_at, reply, replied_at) | "Jag vill ha återkoppling" – högst en öppen per spelare och grupp. Tränaren svarar (`reply`) eller markerar som klar utan svar; klara ligger kvar som historik under spelaren. Tränaren får bara skriva `reply` (och `resolved_at`), och `replied_at` sätts av en trigger. Spelaren ser svaret under Mina lag och får en påminnelse på Hem. Försvinner när spelaren lämnar. |
| `group_overview(gid)` – `security definer` | Kontrollerar att anroparen är gruppens tränare. Returnerar per spelare **bara** det spelaren delar, läst i stunden: aktivitet (antal träningar/matcher den här veckan, senast aktiv, om veckan är planerad), fokus (rubrik och område för huvudfokus och kompletterande fokus) och samarbeten (medspelare med samarbeten som funkar eller testas). Reflektioner, anteckningar, utvärderingar, spelidentitet, styrkor och begränsningar returneras aldrig. |
| `is_group_coach(gid)`, `is_group_member(gid)` | Hjälpfunktioner för reglerna (svarar ja/nej om den inloggade användaren), så att reglerna för grupper och medlemskap inte refererar till varandra i en loop. |

Rollen `coach` i `profiles.role` kan inte sättas av användaren själv: nya konton blir alltid `player` (även om något annat skickas med vid registreringen), och kolumnen går inte att uppdatera från appen. Tränarrollen ges av den som driver tjänsten – se `supabase/snippets/gor-till-tranare.sql`.

Integritetstesterna i `tests/rls/tranare.test.ts` verifierar bland annat att tränaren inte kan läsa några spelartabeller, att översikten bara innehåller det som delas (och inget när delningen stängs av), att en annan tränare och spelare utanför gruppen inte ser något, att medlemmar inte ser varandra och att tränaren inte kan ändra spelarens val.

Kvar: spelargranskade sammanfattningar (`shared_summaries`) och tränarappen för matchförberedelse.
