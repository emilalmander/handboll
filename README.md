# GAMEPLAN

**Individuell utveckling i handboll – spelarens eget verktyg.**

GAMEPLAN hjälper handbollsspelare (från ca 15 år) att förstå sitt eget spel, utveckla sina styrkor, upptäcka nya möjligheter och bli mer medvetna i sina beslut – på träning och i match.

> *"Jag kan inte alltid styra vad vi tränar på, men jag kan alltid styra vad jag väljer att utveckla i träningen."*

Det här repot innehåller **etapp 1 – den första fungerande spelarversionen**: en riktig webbapp med konton, databas och beständig data. Allt spelaren skriver är privat och skyddas av databasens behörighetsregler.

---

## Innehåll

1. [Vad fungerar i etapp 1](#vad-fungerar-i-etapp-1)
2. [Kom igång lokalt](#kom-igång-lokalt)
3. [Testa appen](#testa-appen)
4. [Driftsättning (Supabase + Vercel)](#driftsättning-supabase--vercel)
5. [Redigera situationsbanken](#redigera-situationsbanken)
6. [Integritet och säkerhet](#integritet-och-säkerhet)
7. [Dataskydd och minderåriga – att göra före lansering](#dataskydd-och-minderåriga--att-göra-före-lansering)
8. [Antaganden](#antaganden)
9. [Kvar till etapp 2 och 3](#kvar-till-etapp-2-och-3)

Teknisk fördjupning: [docs/ARKITEKTUR.md](docs/ARKITEKTUR.md). Design och layout för mobil, surfplatta och dator: [docs/DESIGN.md](docs/DESIGN.md).

---

## Vad fungerar i etapp 1

| Del | Vad spelaren kan göra |
|---|---|
| **Konto** | Skapa konto, logga in/ut, återställa lösenord. Godkänna information om databehandling. |
| **Kom igång** | Namn, födelseår (frivilligt), spelhand, positioner i anfall och försvar – helt oberoende av varandra, med primär/sekundär. |
| **Spelidentitet** | Fyra korta frågor, en i taget, som kan sparas och fortsättas senare. Avslutas med "dina största styrkor". |
| **Styrkor, möjligheter, begränsningar** | Lägga till och ta bort (arkiveras i historiken). Visas alltid i pedagogisk ordning: styrkor först. |
| **Långsiktigt fokus** | Ett huvudfokus + 1–3 kompletterande, med VAD / HUR / VARFÖR, område och inriktning. Tre vägar: skriv själv, välj i banken, eller "hjälp mig upptäcka" (frågor utifrån dina styrkor). Man fyller i en fråga i taget med förslag från sin egen plan, och efter spelidentiteten leder appen vidare till huvudfokus. Byta huvudfokus, avsluta med reflektion, utvärderingsdatum (fysiskt fokus: minst en månad). |
| **Följdfrågor** | När spelaren skriver visas korta reflekterande följdfrågor ("Vad innebär det för dig – konkret?"). Regelbaserat nu, förberett för AI. |
| **Veckans fokus** | Välj en riktning för veckan utifrån långsiktigt fokus, egna fokus eller "alltid möjligt". Frivillig tillbakablick på förra veckan. |
| **Situationsbank** | 82 situationer i 15 kategorier för alla positioner, anpassade efter position och spelhand. Sök, filtrera, dagens inspiration, egna situationer. Exempel presenteras som inspiration – inte facit. |
| **Träning** | Snabbstart från startsidan. Välj vad träningen innehåller → appen föreslår fokus som passar, inklusive mentala/beteendefokus som alltid fungerar. Efter träningen: "Fick du arbeta med ditt fokus?" + frivillig reflektion. |
| **Varsam återkoppling** | Om fokus upprepade gånger inte gått att arbeta med frågar appen varsamt varför (högst en gång per tre veckor, kan avfärdas). Påminnelse om att prata med tränaren efter sex veckor med samma huvudfokus. |
| **Match** | Egen matchplan i sju kategorier (motståndarens spelmönster, försvar, anfall, våra spelstarter, medspelares fördelar, egna spelval, minnesanteckningar). Anteckningar kan kopplas till spelstarter. Frivillig matchreflektion med fyra frågor. |
| **Samarbeten** | En minnesbank med samarbeten per medspelare (nummer och/eller förnamn, position, spelhand, typ av spelare). Klistra in en lista ("-Wanne\n-Aranäs"), testa på träning och match och logga hur det gick (funkade / sådär / funkade inte). Behåll det som funkar, ta bort det som inte gör det – borttagna sparas som minne och kan testas igen. Sök och visa "per medspelare" eller "per samarbete". Ett samarbete kan bli dagens träningsfokus, och utvärderingen sparas då automatiskt som ett försök. Matchsidan har en snabböversikt över samarbetena. |
| **Lag och tränare** | Tränaren skapar en grupp och delar en kod eller länk. Spelaren går med under Profil → Mina lag och väljer själv vad tränaren ser: aktivitet, fokus och/eller samarbeten – och kan ändra det eller lämna när som helst. Tränaren får en översikt per spelare, ser vem som vill ha återkoppling och kan svara – frågor och svar ligger kvar under spelaren. Reflektioner, anteckningar, utvärderingar, spelidentitet, styrkor och begränsningar delas aldrig. |
| **Historik** | Tidslinje över fokus, veckor, träningar och matcher. Sparsam "då och nu"-jämförelse av styrkor och spelidentitet. |
| **Profil och data** | Ändra profil, ladda ner all egen data (JSON), radera kontot (all data raderas). |
| **PWA** | Kan installeras på hemskärmen. Service worker cachar **aldrig** personliga sidor. |

---

## Kom igång lokalt

### Krav

- **Node.js 20.9 eller senare** (testat med Node 22)
- **Docker** (för den lokala Supabase-databasen)

### Steg

```bash
npm install
```

```bash
npm run db:start
```

Första gången laddas Supabase-stacken ner (några minuter). När den är igång skrivs `API URL` och `Publishable key` ut. Kopiera sedan miljöfilen:

```bash
cp .env.example .env.local
```

Standardvärdena i `.env.example` fungerar mot den lokala Supabase-stacken. Om `npx supabase status` visar andra värden, uppdatera `.env.local`.

Skapa databasen med testdata:

```bash
npm run db:reset
```

Starta appen:

```bash
npm run dev
```

Öppna <http://localhost:3000>.

### Testkonton (endast lokalt)

| E-post | Lösenord | Beskrivning |
|---|---|---|
| `spelare@gameplan.test` | `gameplan123` | "Alex", vänsterhänt högernia/2:a med ifylld plan, träningar, matchplan och historik |
| `annan@gameplan.test` | `gameplan123` | "Sam", används för att kontrollera att data inte läcker mellan konton |
| `tranare@gameplan.test` | `gameplan123` | "Kim", tränare för gruppen "F13 Testlaget" (kod `TEST-2345`). Alex är med och delar allt. |
| `tranare2@gameplan.test` | `gameplan123` | "Robin", tränare utan grupper (för integritetstesterna) |

Du kan också skapa ett eget konto. Lokalt krävs ingen e-postbekräftelse. Mejl (t.ex. lösenordsåterställning) hamnar i Mailpit: <http://127.0.0.1:54324>. Databasen kan inspekteras i Supabase Studio: <http://127.0.0.1:54323>.

### Användbara kommandon

| Kommando | Gör |
|---|---|
| `npm run dev` | Startar appen |
| `npm run db:reset` | Återskapar databasen från migreringar + testdata |
| `npm run db:types` | Genererar TypeScript-typer från databasen |
| `npm run typecheck` / `npm run lint` | Typkontroll / lint |
| `npm test` | Enhetstester |
| `npm run test:rls` | Integritetstester mot databasen |
| `npm run test:e2e` | Helhetstest i webbläsaren |

---

## Testa appen

### Automatiska tester

```bash
npm test
```

Enhetstester (23 st): situationsbankens kvalitet (unika id, alla fält, alla positioner har innehåll), anpassning efter position och spelhand, datum/veckor, frågemotorn, påminnelselogiken och validering.

```bash
npm run db:reset && npm run test:rls
```

Integritetstester (42 st) som går via samma API som appen, med två riktiga konton. De kontrollerar bland annat att:

- anonyma besökare inte kan läsa någon tabell,
- en spelare inte kan läsa, ändra, radera eller exportera någon annans data – inte ens med känt id,
- en spelare inte kan koppla egna rader till någon annans veckoplan, match eller fokus,
- en spelare inte kan ge sig själv tränarroll,
- databasen själv upprätthåller "ett huvudfokus" och "högst tre kompletterande".

```bash
npm run test:e2e
```

Helhetstest i en mobilwebbläsare (kräver `npm run dev` igång och en Chromium för Playwright – kör `npx playwright install chromium` första gången). Skapar ett nytt konto och går igenom 14 steg: registrering → introduktion → spelidentitet → huvudfokus → kompletterande fokus från banken → veckoplan → träning med efterreflektion → matchplan med kopplad spelstart → matchreflektion → egen situation → historik → export → radering av kontot.

### Testa själv – förslag på genomgång

> **Tillfällig vyväljare:** på en skärm som är minst 720 px bred finns knapparna **Visa som: Auto · Mobil · iPad · Dator** högst upp. Med dem kan du se hur appen ser ut på mobil och surfplatta direkt från datorn. Valet sparas i webbläsaren. På riktiga mobiler syns varken väljaren eller ramen. Väljaren ska tas bort före lansering (se `src/components/view-switcher.tsx`).

1. Logga in som `spelare@gameplan.test`. Startsidan visar huvudfokus, kompletterande fokus, veckans fokus och knapparna **Träning** och **Match**.
2. **Träning** → välj "Mycket försvar" → se hur förslagen sorteras → välj ett fokus → "Kör!" → efter träningen: svara och reflektera.
3. **Match** → IK Norrsken → titta på hur anteckningen om vänsternian är kopplad till spelstart "Blå". Lägg till en egen anteckning.
4. **Plan** → lägg till en styrka, öppna ett fokus, prova "Gör till huvudfokus".
5. **Situationer** → växla mellan "Mina positioner" och "Alla" → öppna en situation → "Lägg i veckans fokus".
6. **Samarbeten** → öppna #6 Vera → växla mellan Träning och Match → tryck "Funkade" på Aranäs → "Behåll – det funkar". Prova "Per samarbete" och sök på "Hjarup".
7. **Plan → Historik** → se tidslinjen och "Då och nu".
8. Skapa ett nytt konto och gå igenom introduktionen från början.

---

## Driftsättning (Supabase + Vercel)

### 1. Supabase

1. Skapa ett projekt på [supabase.com](https://supabase.com). Välj en **EU-region** (t.ex. Stockholm eller Frankfurt).
2. Koppla repot och skicka upp databasschemat:

   ```bash
   npx supabase login
   ```

   ```bash
   npx supabase link --project-ref <ditt-projekt-id>
   ```

   ```bash
   npx supabase db push
   ```

   `db push` kör bara migreringarna. **Testdatan i `supabase/seed.sql` ska aldrig köras i produktion.**
3. Under **Authentication → URL Configuration**: sätt *Site URL* till din domän (t.ex. `https://gameplan.vercel.app`) och lägg till `https://<din-domän>/auth/callback` som *Redirect URL*.
4. E-post – välj ett av två:
   - **Gratis, utan e-posttjänst:** under **Authentication → Providers → Email**, stäng av **Confirm email**. Spelarna kommer in direkt efter registreringen. "Glömt lösenord" skickar då inget mejl – sätt ett nytt lösenord med `supabase/snippets/nytt-losenord.sql`.
   - **Med e-post:** slå på **Confirm email** och ställ in egen SMTP (Authentication → Emails), t.ex. ett eget Gmail-konto med applösenord. Supabase inbyggda mejltjänst skickar bara till medlemmar i ditt Supabase-team och har mycket låg gräns.
5. Sätt minsta lösenordslängd till 8 (Authentication → Policies) så att det matchar appen.

### 2. Vercel

1. Importera repot i [Vercel](https://vercel.com).
2. Lägg till miljövariablerna (Project Settings → Environment Variables):

   | Namn | Värde |
   |---|---|
   | `NEXT_PUBLIC_SUPABASE_URL` | Projektets URL (Supabase → Project Settings → API) |
   | `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Projektets *publishable key* |

3. Driftsätt. Appen behöver **ingen** service-/secret-nyckel – all åtkomst sker med användarens egen session och RLS.

### 3. Bra att veta

- **Gratisnivåerna räcker för ett lag.** Supabase pausar dock gratisprojekt som inte använts på en vecka (t.ex. under ett sommaruppehåll). Det går att starta igen i Supabase, eller så väljer man betalnivån.
- **Installera på mobilen:** öppna adressen i Safari (iPhone) → Dela → *Lägg till på hemskärmen*, eller i Chrome (Android) → *Installera app*. Ingen App Store behövs.
- **Konton och översikt:** alla konton syns i Supabase under *Authentication → Users*. Där kan man skicka om bekräftelsemejl och radera konton.
- **Göra någon till tränare:** tränaren skapar ett vanligt konto. Kör sedan `supabase/snippets/gor-till-tranare.sql` i Supabase SQL-editor med tränarens e-postadress. Nästa gång tränaren laddar appen visas tränarvyn (Mina lag).

---

## Redigera situationsbanken

Situationsbanken ligger i koden, typad och versionshanterad:

```
src/content/situationer/
├── types.ts       – datatyper
├── index.ts       – kategorier + filtrering/sök
├── anfall.ts      – anfallssituationer
├── forsvar.ts     – försvarssituationer (inkl. målvakt och hemjobb)
└── generellt.ts   – mentalt, beteende och fysiskt
```

Lägg till en situation genom att kopiera en befintlig och ändra den. Regler:

- `slug` måste vara unik och får **aldrig ändras** för en befintlig situation (den kan vara sparad hos spelare).
- Ange `positions` om situationen bara gäller vissa positioner och `hand` om spelhanden spelar roll.
- Skriv frågor som får spelaren att tänka, och exempel som möjliga handlingar – inte facit.

Kör `npm test` efteråt – testerna fångar dubbletter och saknade fält. Spelarnas egna situationer sparas i databasen (`custom_situations`).

---

## Integritet och säkerhet

Integritet är en av produktens viktigaste principer och säkerställs **tekniskt i databasen**, inte bara i gränssnittet:

- **Row Level Security** på alla tabeller: endast ägaren (`auth.uid()`) kan läsa och skriva sina rader. Anonyma användare har inga rättigheter alls.
- **Sammansatta främmande nycklar** `(id, user_id)` gör det omöjligt att koppla en rad till någon annans data.
- **Kolumnrättigheter**: användaren kan inte ändra sin egen roll.
- **Ingen service-nyckel i appen** – servern agerar alltid som den inloggade användaren.
- **Export och radering** körs som databasfunktioner. Radering tar bort kontot och all data (`on delete cascade`).
- **Ingen cachning av personlig data**: appen renderas dynamiskt per användare, och service workern cachar aldrig personliga sidor.
- All indata valideras på servern (Zod) och med begränsningar i databasen (längd, giltiga värden).
- Säkerhetsheaders (bl.a. `X-Frame-Options: DENY`, `nosniff`).

Inför etapp 3: tränare får **aldrig** läsrättigheter till spelartabellerna. Delning sker via separata tabeller som spelaren själv aktivt skriver till – se [docs/ARKITEKTUR.md](docs/ARKITEKTUR.md#etapp-3--lag-och-tränare).

---

## Dataskydd och minderåriga – att göra före lansering

Appen kan användas av minderåriga. Det som är gjort i koden:

- Dataminimering: bara namn/smeknamn, födelseår (frivilligt, inte fullständigt datum), spelhand och positioner utöver det spelaren själv skriver.
- Tydlig information i klartext om vilken data som sparas och vem som ser den (`/om-dina-data`), som spelaren bekräftar vid registrering.
- Rekommendation till spelare under 16 att prata med vårdnadshavare.
- Export och radering av all egen data direkt i appen.

**Detta är inte en juridisk bedömning och ingen regelefterlevnad har verifierats.** Innan riktiga användare bjuds in behöver den som driftsätter appen bland annat:

- [ ] Ta fram en juridiskt granskad integritetspolicy (personuppgiftsansvarig, rättslig grund, lagringstider, kontakt).
- [ ] Ta ställning till samtycke för barn och om vårdnadshavares medgivande behövs för vissa åldrar.
- [ ] Teckna personuppgiftsbiträdesavtal med Supabase och Vercel och säkerställa EU-lagring.
- [ ] Bestämma rutiner för konton som inte används (gallring).
- [ ] Slå på e-postbekräftelse och egen SMTP i produktion.

---

## Antaganden

Dokumenterade beslut där specifikationen lämnade utrymme:

- **Positionskoder:** anfall V6, H6, V9, M9, H9, LS (linjespelare), MV. Försvar P1 (ytterst), P2, P3 (centralt), MV.
- **Målvaktsspel** finns som egen kategori under Försvar, så att målvakter får relevant innehåll.
- **Situationsbanken ligger i koden** i stället för i databasen – enklast att redigera och versionshantera nu, och den kan flyttas till databasen om ett redigeringsgränssnitt behövs.
- **Veckan börjar på måndag** och alla datum räknas i svensk tid.
- **Nytt huvudfokus ersätter det gamla**, som sparas i historiken. Ett kompletterande fokus kan också göras till huvudfokus.
- **Fysiska fokus** får automatiskt ett utvärderingsdatum minst en månad fram.
- **Spelidentiteten sparas som ögonblicksbild** när den ändras efter minst ett dygn, för meningsfulla jämförelser över tid.
- **Endast spelarkonton** kan skapas i etapp 1; databasen har redan en roll-kolumn för tränare.
- **Mörkt tema** för en sportig känsla och bra läsbarhet i hallen.

---

## Kvar till etapp 2 och 3

**Etapp 2 – AI och fördjupning**

- AI-genererade följdfrågor (gränssnittet finns: `src/lib/coach/questions.ts` → byt mot en Server Action, nyckeln stannar på servern).
- AI-stöd vid val av fokusområden, fördjupad reflektion, rikare utvecklingsjämförelser.

**Etapp 3 – Lag och tränare**

- ~~Grupper, inbjudningar och tränaröversikt~~ – byggt (se tabellen ovan).
- **Tränarapp för matchförberedelse** (idé från en tränare): lyfta fram de spelstarter laget tror att det kommer att använda och tränar på inför matchen, och ett bibliotek med spelstarter att snabbt bläddra i och plocka ur under matchen. Spelarens egna samarbeten förblir privata – en eventuell koppling sker bara om spelaren själv delar.
- Spelargranskade sammanfattningar som delas först efter uttryckligt godkännande.

Hur arkitekturen förbereder detta beskrivs i [docs/ARKITEKTUR.md](docs/ARKITEKTUR.md).
