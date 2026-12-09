# GAMEPLAN – design och layout per enhet

Det här dokumentet beskriver hur gränssnittet ska se ut och bete sig på **mobil**, **surfplatta** och **dator**,
och vilka byggstenar (glastema, knappar, kort) som används. Nya sidor ska följa samma mönster.

## Grundidéer

1. **Mobil först.** Appen används oftast i omklädningsrummet eller på väg till träningen. Allt ska gå att göra
   med en tumme.
2. **Du ska alltid veta var du är.** Varje undersida har en "Du är här"-rad med en stor tillbaka-knapp som följer
   med när man scrollar. Huvudmenyn visar vilken del man är i.
3. **Det finns alltid en väg ut.** Varje formulär har både en sparaknapp och "Avbryt"/"Stäng". Inget flöde kräver
   att man sparar för att komma vidare.
4. **Lugn yta, tydliga val.** Mörk, djup bakgrund. Innehåll på halvgenomskinligt glas. Färgen används för det
   man ska göra: lime = träning och primära val, orange = match.

## Brytpunkter

| Enhet                                 | Bredd       | Tailwind       |
| ------------------------------------- | ----------- | -------------- |
| Mobil                                 | < 640 px    | (standard)     |
| Stor mobil / liten platta             | 640–767 px  | `sm:`          |
| Surfplatta stående (t.ex. iPad 820 px) | 768–1023 px | `md:`          |
| Dator och surfplatta liggande         | ≥ 1024 px   | `lg:` (`xl:`)  |

## Mobil (< 640 px)

- **Toppbar** (glas, 60 px, full bredd): logga till vänster, profilknapp (initial) till höger.
- **Huvudmeny**: flytande glas-pill längst ner med fem mål – **Aktivitet** (träning och match), **Samarbeten**,
  en rund, upphöjd **Hem**-knapp i mitten, **Plan** och **Situationer**. Stora klickytor (minst 58 px höga).
  Aktivt mål får färg (lime, eller orange när man är i Match) och en ljus bakgrund. Är man redan på Hem öppnar
  mittknappen **Alla sidor** – ett rutnät med alla delar (även Veckan, Historik, Mina lag och Profil).
  Ligger ovanför iPhone-hemindikatorn (`safe-area-inset-bottom`).
- **Menyn minns var du var.** Varje del (Aktivitet, Samarbeten, Plan …) kommer ihåg senaste sidan under
  sessionen: Match → en match → Samarbeten → Aktivitet tar dig tillbaka till matchen. Trycker man på delen man
  redan är i kommer man till delens startsida. Undantag: **Situationer** öppnas alltid från början, eftersom
  det kändes som ett fel att hamna i den situation man senast läste.
- **Situationer utan positioner:** saknar man positioner på en sida (till exempel en tränare) visas alla
  situationer direkt, utan filtret "Mina positioner".
- **Flikar** mellan sidor som hör ihop (Träning | Match, Plan | Veckan | Historik) ligger alltid först på sidan
  och står därför på exakt samma plats oavsett vald flik. Delens namn är detsamma överallt: menyn, fliken och
  tillbaka-knapparna säger "Plan".
- **Hem** är kompakt: överst det man troligen vill göra nu (utvärdera dagens träning, matchplan inför dagens
  match eller en frivillig matchreflektion), sedan Träning och Match, och små genvägar till Samarbeten, Plan och
  Situationer.
- **Innehåll**: en kolumn, 16 px marginal, max 576 px.
- **"Du är här"-rad**: klistrar under toppbaren, går kant i kant. Stor tillbaka-knapp (min. 40 px hög) + sidans namn.
- **Åtgärdsdocka**: på sidor där något pågår (dagens träning) ligger knapparna "Utvärdera" och "Stäng" i en
  glasdocka som klistrar ovanför bottenmenyn.
- **Horisontella listor** (inspiration, kategorier, filter) scrollar i sidled och går ut till skärmkanten.
- Knappar i formulär: två i bredd (t.ex. "Spara" + "Avbryt"), stora (56 px).

## Surfplatta (640–1023 px)

- **Samma navigation som mobil** (toppbar + flytande bottenmeny). Plattan hålls ofta i händerna och
  bottenmenyn är nära tummarna.
- **Innehåll**: upp till 840 px brett, 24 px marginal.
- **Listor blir två kolumner**: situationer, matcher, träningsval, medspelare (tre kolumner på bred dator).
- **Inspirationskort** visas som tre kort i rad (från 768 px) i stället för sidledsscroll.
- **Formulär och läsflöden** (dagens träning, utvärdering, nytt fokus, matchreflektion, veckans fokus,
  historik, profil) hålls smala: max 768 px.
- **Inloggning/konto**: formuläret ligger på ett glaskort.

## Dator (≥ 1024 px) – även iPad liggande

- **Sidomeny** (glas) fast till vänster, 236 px: logga, Hem, Träning, Match, Samarbeten, Plan (med flikarna Plan,
  Veckan och Historik) och Situationer, och längst ner profil med namn. Bara en punkt lyser åt gången. Toppbaren och
  bottenmenyn döljs. Tränare har en egen meny: Mina lag och Situationer.
- **Innehåll**: upp till 1120 px brett, till höger om sidomenyn.
- **"Du är här"-rad**: flytande, rundad glasremsa högst upp i innehållet (klistrar vid scroll).
- **Översiktssidor får två kolumner** (`TwoCol`, ca 60/40):

  | Sida            | Vänster (huvud)                              | Höger (stöd)                    |
  | --------------- | -------------------------------------------- | ------------------------------- |
  | Hem             | Träning/Match-korten, påminnelser, mitt fokus | Veckans fokus, spelidentitet    |
  | Plan            | Spelidentitet, styrkor/möjligheter/begränsningar | Långsiktigt fokus, veckan    |
  | Träning         | Välj dagens fokus / pågående träning         | Senaste träningarna             |
  | Situation       | Beskrivning, frågor, möjliga handlingar      | "Mitt fokus" och snabbval       |
  | Match (detalj)  | Matchplan och fokus (max 768 px), därefter samarbeten och anteckningar i två–tre kolumner |      |
  | Medspelare      | Samarbeten som funkar                        | Samarbeten som testas           |

- **Formulär och läsflöden** hålls smala (max 768 px) och centreras – långa rader är svåra att läsa.

## Glastemat

Definieras i `src/app/globals.css`.

| Byggsten           | Användning                                                                 |
| ------------------ | -------------------------------------------------------------------------- |
| `Scene`            | Fast bakgrund: djupblå gradient, tre färgljus (lime, himmel, glöd) och en handbollsplan i perspektiv som golv. `src/components/scene.tsx` |
| `glass`            | Kort, listrader, menyer: halvgenomskinlig yta, `backdrop-filter: blur(22px) saturate(165%)`, ljuskant upptill, mjuk skugga under. |
| `glass-bar`        | Toppbar och "Du är här"-rad: mörkare glas utan skugga.                     |
| `btn-lime` / `btn-ember` | Primärknappar med djup: gradient, ljus överkant, mörk underkant, färgad glöd. |
| `btn-glass`        | Sekundärknappar och chips: glas med tydligare kant.                        |
| `tile-3d` + `tile-lime`/`tile-ember` | De stora Träning/Match-korten på Hem: gradient, glans och ring i hörnet. |
| `.bg-surface`      | Äldre ytor som använder ytfärgen blir automatiskt glas (se `@layer base`).  |

Komponenter i `src/components/ui.tsx` använder detta: `Button`/`ButtonLink` (`primary`, `match`,
`secondary`, `ghost`, `danger`), `Card`, `ListLink`, `EmptyState`, `PageHeader` (med `back` och `crumb`),
`TwoCol` och `Narrow`.

### Färger

| Token          | Värde                     | Används till                       |
| -------------- | ------------------------- | ---------------------------------- |
| `bg`           | `#04070f`                 | Bakgrund                           |
| `surface`      | `rgb(18 28 50 / .55)`     | Glasytor                           |
| `surface-2`    | `rgb(40 56 92 / .42)`     | Inre ytor, aktiva val              |
| `line`         | vitt 9 %                  | Kanter                             |
| `line-strong`  | vitt 18 %                 | Kanter på knappar, menyer          |
| `lime`         | `#c6f432`                 | Träning, primära val               |
| `ember`        | `#ff7a3d`                 | Match                              |
| `sky`          | `#5cc8ff`                 | Inspiration, möjligheter           |
| `amber`        | `#ffb547`                 | Begränsningar, varningar           |

### Tillgänglighet och prestanda

- **Minskad transparens** (`prefers-reduced-transparency`): glaset blir ogenomskinligt och oskärpan stängs av.
- **Webbläsare utan `backdrop-filter`**: ytorna blir nästan ogenomskinliga så att texten alltid går att läsa.
- **Minskad rörelse** (`prefers-reduced-motion`): övergångar och animationer stängs av.
- Text ligger alltid på glas med minst 55 % täckning eller direkt på den mörka bakgrunden – kontrasten är god.
- Inmatningsfält har 16 px text så att iOS inte zoomar.
- Klickytor är minst 40 px höga (knappar 44–56 px).
- Bakgrunden är `position: fixed` och `pointer-events: none` och ritas en gång – ingen påverkan på scroll.

## Tillfällig vyväljare (för granskning)

På skärmar från 720 px finns **Visa som: Auto · Mobil · iPad · Dator** överst. Sidan läggs då i en ram med vald
storlek (390 × 844, 820 × 1180 eller 1440 × 900, förminskad om den inte får plats), och alla bredd-regler (`@media`)
räknas om för ramens bredd – så det man ser är samma layout som på enheten. Ramen har `transform`, så att fasta
element (bottenmeny, sidomeny, bakgrund) hamnar i ramen, och skrollningen sker i ett inre lager så att de står still.

Väljaren är tillfällig. Ta bort `src/components/view-switcher.tsx`, `<ViewSwitcher />` och ram-elementen i
`src/app/layout.tsx` samt avsnittet "Vyväljare" i `globals.css` – då väljs layouten enbart automatiskt.

## Små beteenden

- **Tomt fält:** trycker man "Lägg till"/"Spara" när ett fält som måste fyllas i är tomt skakar fältet till och
  blinkar rött (`data-required` på fältet, se `src/components/empty-field-nudge.tsx`). Vid minskad rörelse blinkar
  det bara.
- **Ångra:** tar man bort en styrka, möjlighet eller begränsning visas "Borttagen: … · Ångra". Äldre borttagna
  ligger under "Borttagna" och kan läggas tillbaka.
- **Spelidentitet:** varje svar har en egen "Ändra"-knapp, och "Redigera allt" visar alla frågor på en sida. Bara
  första gången går man igenom frågorna en i taget.
- **Guidad start hela vägen till fokus:** Kom igång → spelidentitet → huvudfokus → (frivilligt) kompletterande fokus
  → startsidan. Saknas huvudfokus leder spelidentitetens sista steg vidare dit, och Plan visar "Nästa steg: Välj ditt
  huvudfokus" överst. När ett fokus är sparat finns två tydliga val: "Klart – till startsidan" eller "Lägg till
  kompletterande fokus".
- **Nytt fokus, en fråga i taget:** först tre vägar (skriv själv, välj en situation, hjälp mig upptäcka). Skriv
  själv och situationer går in i en guide med stegen Område → Utgå från → Vad → Hur → Varför → Klart. Området och
  rubriken är krav, resten är frivilligt. Under rubriken finns förslag: spelarens egna styrkor, möjligheter eller
  begränsningar, och exempel för området (`src/lib/focus-guide.ts`). Sista steget visar allt med "Ändra" per rad,
  typ av fokus (bara när det redan finns ett huvudfokus) och snabbval för utvärdering. "Tillbaka" och
  "Fortsätt"/"Spara fokus" ligger i en docka ovanför menyn, så att knappen alltid syns.
- **Situationsbanken:** varje kategori har en diskret egen färg (kant och ton i glaset) så att listan går att
  skumma.

## Lite text

Varje sida ska gå att skumma. Det som står på skärmen ska man kunna trycka på eller läsa som sitt eget innehåll –
inte förklaringar om hur appen fungerar.

- **Sidhuvud:** bara rubrik. Ingen ingress. Överrubrik bara när den bär information (datum på match och träning).
  På sidor med flikar (Plan, Veckan, Historik) är rubriken dold för ögat (`sr-only`) – fliken säger redan var man är.
- **Sektioner:** ingen förklaringsrad under rubriken.
- **Fält:** etikett + platshållare. Frågan eller exemplet ligger i platshållaren. "Frivilligt" är en liten etikett
  vid rubriken (`<Label optional>`), inte en egen rad. Hjälptext (`hint`) bara för krav eller vem som ser något
  ("Minst 8 tecken", "Syns inte för spelarna").
- **Kort:** ingen upprepad etikett ("Samarbete · Testar") när sektionen redan säger det.
- **Långa listor:** visa tre, resten bakom "Visa n till" (träningsväljaren). Korta val som chips
  ("Alltid möjligt").
- **Formulär som upprepas:** i matchplanen ligger "lägg till" bakom en liten knapp ("+ Anteckning") när kategorin
  redan har innehåll.
- **Tomma lägen:** en rubrik och en knapp. Högst en kort rad text.
- **Inget dubbelt:** samma information visas inte på två ställen på en sida (veckan visas under Veckan och på Hem –
  inte på Plan).

## Checklista för en ny sida

1. Undersida? Ge `PageHeader` en `back` (och gärna `crumb`).
2. Formulär? Lägg sidan under en route-layout med `Narrow`, och ge formuläret "Avbryt"/"Stäng".
3. Översikt med huvud- och stödinnehåll? Använd `TwoCol`.
4. Listor med korta rader: `grid gap-2 sm:grid-cols-2`.
5. Ytor: `Card` / `ListLink` / `glass` – inte egna bakgrundsfärger.
6. Kontrollera i 390 px (mobil), 820 px (platta) och 1440 px (dator) – ingen horisontell scroll.
7. Läs sidan högt: kan någon rad tas bort utan att något går förlorat? Ta bort den (se "Lite text").
