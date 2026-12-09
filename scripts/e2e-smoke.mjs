// =====================================================================
// GAMEPLAN – helhetstest i webbläsaren (etapp 1)
//
// Skapar ett nytt konto och går igenom hela spelarflödet:
// registrering → introduktion → spelidentitet → fokus (en fråga i taget) → vecka →
// träning → match → reflektion → egen situation → samarbeten → historik →
// export → radering av kontot.
//
// Kräver att appen kör (npm run dev) mot lokal Supabase.
// Kör: npm run test:e2e   (BASE_URL kan anges, standard http://localhost:3000)
// =====================================================================
import { chromium, devices } from "playwright";
import assert from "node:assert/strict";

const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const email = `e2e-${Date.now()}@gameplan.test`;
const password = "testlosen123";

const browser = await chromium.launch(
  process.env.PW_CHROMIUM_PATH ? { executablePath: process.env.PW_CHROMIUM_PATH } : {},
);
const context = await browser.newContext({ ...devices["iPhone 13"] });
// Next.js utvecklarikon ("N") ligger över menyn nere till vänster – dölj den i testet.
const hideDevOverlay = () =>
  document.addEventListener("DOMContentLoaded", () => {
    const style = document.createElement("style");
    style.textContent = "nextjs-portal{display:none!important}";
    document.head.appendChild(style);
  });
await context.addInitScript(hideDevOverlay);
const page = await context.newPage();
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));

let step = 0;
async function check(name, fn) {
  step++;
  try {
    await fn();
    console.log(`✓ ${step}. ${name}`);
  } catch (err) {
    console.error(`✗ ${step}. ${name}\n  ${err.message}`);
    await page.screenshot({ path: `e2e-fel-${step}.png`, fullPage: true }).catch(() => {});
    await browser.close();
    process.exit(1);
  }
}

const url = (path) => `${BASE}${path}`;
const isoIn = (days) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toLocaleDateString("sv-SE");
};

await check("Utloggad besökare skickas till inloggningen", async () => {
  await page.goto(url("/plan"));
  await page.waitForURL(/\/logga-in\?next=%2Fplan/);
});

await check("Skapa konto", async () => {
  await page.goto(url("/skapa-konto"));
  await page.fill("#display_name", "Testa");
  await page.fill("#email", email);
  await page.fill("#password", password);
  await page.check('input[name="privacy_ack"]');
  await page.getByRole("button", { name: "Skapa konto" }).click();
  await page.waitForURL(/\/kom-igang/);
});

await check("Introduktion: spelhand och positioner (anfall och försvar oberoende)", async () => {
  await page.selectOption("#birth_year", "2009");
  await page.getByRole("button", { name: "Vänsterhänt" }).click();
  await page.getByRole("button", { name: "Fortsätt" }).click();
  await page.getByRole("button", { name: /Högernia/ }).click();
  await page.getByRole("button", { name: /Högersex/ }).click();
  await page.getByRole("button", { name: "Fortsätt" }).click();
  await page.getByRole("button", { name: /Position 3/ }).click();
  await page.getByRole("button", { name: "Fortsätt" }).click();
  await page.getByRole("button", { name: "Börja med min spelidentitet" }).click();
  await page.waitForURL(/\/plan\/identitet/);
});

await check("Spelidentitet i små steg + styrka", async () => {
  await page.locator("textarea[name=answer]").fill("En spelare som vågar utmana och skapar för andra.");
  await page.getByRole("button", { name: "Spara och fortsätt" }).click();
  await page.waitForURL(/steg=2/);
  for (const n of [3, 4, 5]) {
    await page.getByRole("link", { name: "Hoppa över" }).click();
    await page.waitForURL(new RegExp(`steg=${n}`));
  }
  await page.getByLabel("Lägg till styrka").fill("Hårt skott");
  await page.getByRole("button", { name: "Lägg till" }).click();
  await page.getByText("Hårt skott").waitFor();
  // Utan huvudfokus leder sista steget vidare till huvudfokus.
  await page.getByText("Nästa steg: välj ditt").waitFor();
  await page.getByRole("link", { name: "Fortsätt", exact: true }).click();
  await page.waitForURL(/\/plan\/fokus\/ny\?niva=main/);
});

await check("Huvudfokus en fråga i taget (VAD/HUR/VARFÖR)", async () => {
  await page.getByRole("link", { name: /Jag vet vad jag vill utveckla/ }).click();
  await page.waitForURL(/skriv=1/);
  const fortsatt = page.getByRole("button", { name: "Fortsätt", exact: true });
  // Område krävs – appen säger till i stället för att gå vidare.
  await fortsatt.click();
  await page.getByRole("alert").filter({ hasText: "Välj ett område." }).waitFor();
  await page.getByRole("button", { name: /^Försvar/ }).click();
  await fortsatt.click();
  // Styrkan från spelidentiteten syns som hjälp.
  await page.getByText("Styrkor i din plan: Hårt skott").waitFor();
  await page.getByRole("button", { name: /Bygga bort en begränsning/ }).click();
  await fortsatt.click();
  // Rubrik krävs; förslag för området finns.
  await fortsatt.click();
  await page.getByRole("alert").filter({ hasText: "Ge ditt fokus en kort rubrik." }).waitFor();
  await page.getByRole("button", { name: "Kliva i rätt läge" }).click();
  assert.equal(await page.inputValue("#title"), "Kliva i rätt läge");
  await page.fill("#title", "Kliva med kontroll som 3:a");
  await page.locator("textarea[name=what]").fill("Kliva mot nian utan att bli passerad.");
  await fortsatt.click();
  await page.locator("textarea[name=how]").fill("När nian tar emot kliver jag, med korta steg.");
  await fortsatt.click();
  await page.locator("textarea[name=why]").fill("Vi släpper in för många genombrott centralt.");
  await fortsatt.click();
  // Sammanfattning med allt ifyllt, och möjlighet att ändra.
  await page.getByRole("heading", { name: "Ser det bra ut?" }).waitFor();
  await page.getByText("Kliva mot nian utan att bli passerad.", { exact: true }).last().waitFor();
  await page.getByRole("button", { name: "Ändra HUR" }).click();
  await page.getByRole("heading", { name: "Hur ska du agera?" }).waitFor();
  await fortsatt.click();
  await fortsatt.click();
  await page.getByRole("button", { name: "Om 4 veckor" }).click();
  await page.getByRole("button", { name: "Spara fokus" }).click();
  await page.waitForURL(/\/plan\/fokus\/[0-9a-f-]+\?ny=1/);
  await page.getByText("Ditt huvudfokus är sparat").waitFor();
  await page.getByText(/Utvärdera/).first().waitFor();
  // Nästa steg: kompletterande fokus (frivilligt) eller klart.
  await page.getByRole("link", { name: "Lägg till kompletterande fokus" }).waitFor();
  await page.getByRole("link", { name: "Klart – till startsidan" }).click();
  await page.waitForURL(/\/hem/);
  await page.goto(url("/plan"));
  await page.getByText("En spelare som vågar utmana").waitFor();
  assert.equal(await page.getByText("Välj ditt huvudfokus").count(), 0);
});

await check("Kompletterande fokus från situationsbanken (anpassad efter position och spelhand)", async () => {
  await page.goto(url("/situationer?valj=fokus&niva=complement"));
  // Vänsterhänt högernia ska se den vänsterhänta situationen men inte den högerhänta.
  await page.getByText("Skapa skottläge som vänsterhänt högernia").waitFor();
  assert.equal(await page.getByText("Angrepp som högerhänt högernia").count(), 0);
  await page.getByRole("link", { name: /När försvararen kliver högt mot högernian/ }).click();
  await page.getByRole("link", { name: "Utgå från den här situationen" }).click();
  await page.waitForURL(/situation=h9-forsvarare-kliver-hogt/);
  assert.equal(await page.inputValue("#title"), "När försvararen kliver högt mot högernian");
  // Området är redan valt utifrån situationen – bara att gå vidare.
  for (let i = 0; i < 5; i++) await page.getByRole("button", { name: "Fortsätt", exact: true }).click();
  await page.getByText("Kompletterande fokus", { exact: true }).first().waitFor();
  await page.getByRole("button", { name: "Spara fokus" }).click();
  await page.waitForURL(/\/plan\/fokus\/[0-9a-f-]+\?ny=1/);
  await page.getByText("Frivilligt – du har 1 av 3.").waitFor();
});

await check("Veckoplanering", async () => {
  await page.goto(url("/vecka"));
  await page.getByPlaceholder("Eget fokus för veckan…").fill("Prata mer i försvaret");
  await page.getByRole("button", { name: "Lägg till", exact: true }).click();
  await page.locator("#intention").fill("Fokus på försvaret, laget kör mycket försvar.");
  await page.getByRole("button", { name: "Spara veckans fokus" }).click();
  await page.waitForURL(/\/hem\?vecka=sparad/);
  await page.getByText("Prata mer i försvaret").waitFor();
});

let sessionUrl = "";
await check("Träning: välj fokus utifrån innehåll – dagens fokus kräver ingen utvärdering", async () => {
  await page.goto(url("/traning"));
  await page.getByRole("button", { name: "Mycket försvar" }).click();
  await page.getByRole("button", { name: /Kliva med kontroll som 3:a/ }).first().click();
  await page.locator("#intention").fill("Korta steg när nian tar emot.");
  await page.getByRole("button", { name: "Kör!" }).click();
  await page.waitForURL(/\/traning\/[0-9a-f-]+$/);
  sessionUrl = page.url();
  assert.equal(await page.locator("#utvardering").count(), 0, "Utvärderingen ska inte visas under träningen");
  await page.getByRole("link", { name: "Stäng", exact: true }).click();
  await page.waitForURL(/\/traning\?stangd=1/);
  await page.getByText("Pågående träning").first().waitFor();
});

await check("Träning: tillbaka till dagens fokus och utvärdera efteråt", async () => {
  await page.goBack();
  await page.waitForURL(sessionUrl);
  await page.getByRole("button", { name: "Utvärdera", exact: true }).click();
  await page.getByRole("button", { name: /^Delvis/ }).click();
  await page.locator("textarea[name=reflection]").fill("Fick tre lägen, två gick bra.");
  await page.getByRole("button", { name: "Spara utvärdering" }).click();
  await page.waitForURL(/\/traning\?klar=1/);
});

let matchUrl = "";
await check("Matchplan med spelstart och kopplad anteckning", async () => {
  await page.goto(url("/match/ny"));
  await page.fill("#opponent", "Testlaget HK");
  await page.fill("#match_date", isoIn(2));
  await page.getByRole("button", { name: "Hemma" }).click();
  await page.getByRole("button", { name: "Skapa matchplan" }).click();
  await page.waitForURL(/\/match\/[0-9a-f-]+$/);
  matchUrl = page.url();

  await page.getByLabel("Spelstartens namn").fill("Blå");
  const playsSection = page.locator("details", { hasText: "Våra spelstarter" });
  await playsSection.locator("textarea[name=content]").fill("Växel V9–M9, linjen spärrar.");
  await playsSection.getByRole("button", { name: "Lägg till" }).click();
  await page.getByText("Växel V9–M9, linjen spärrar.").waitFor();

  const edges = page.locator("details", { hasText: "Medspelares fördelar" });
  await edges.locator("summary").click();
  await edges.locator("textarea[name=content]").fill("Vår V9 vinner en mot en mot deras 2:a.");
  await edges.locator("select[name=linked_note_id]").selectOption({ label: "Blå" });
  await edges.getByRole("button", { name: "Lägg till" }).click();
  await edges.getByText("↔ Blå").waitFor();
});

await check("Frivillig matchreflektion", async () => {
  await page.goto(`${matchUrl}/reflektion`);
  await page.locator("textarea[name=did_well]").fill("Bra kommunikation i försvaret.");
  await page.locator("textarea[name=take_forward]").fill("Kliva tidigare.");
  await page.getByRole("button", { name: "Spara reflektion" }).click();
  await page.waitForURL(/reflektion=sparad/);
  await page.getByText("Kliva tidigare.").waitFor();
});

await check("Egen situation → veckans fokus", async () => {
  await page.goto(url("/situationer/egen/ny"));
  await page.fill("#title", "När deras 3:a kliver mot mig");
  await page.fill("#questions", "Vad öppnas bakom?\nVem blir fri?");
  await page.getByRole("button", { name: "Spara situation" }).click();
  await page.waitForURL(/\/situationer\/egen\/[0-9a-f-]+$/);
  await page.getByRole("button", { name: "Lägg i veckans fokus" }).click();
  await page.waitForURL(/\/vecka\?tillagd=1/);
  await page.getByRole("main").getByText("När deras 3:a kliver mot mig").waitFor();
});

let teammateUrl = "";
await check("Samarbeten: medspelare från inklistrad lista, logga försök, behåll och ta bort", async () => {
  await page.goto(url("/samarbeten"));
  await page.getByRole("link", { name: /Lägg till medspelare/ }).click();
  await page.waitForURL(/\/samarbeten\/ny$/);
  await page.fill("#shirt_number", "6");
  await page.fill("#name", "Kim");
  await page.getByRole("button", { name: "M9", exact: true }).click();
  await page.fill("#role", "Genombrottsspelare");
  await page.fill("#plays", "-Wanne\n- Aranäs\n-Hjarup");
  await page.getByRole("button", { name: "Lägg till", exact: true }).click();
  await page.waitForURL(/\/samarbeten\/[0-9a-f-]+\?ny=1$/);
  teammateUrl = page.url().replace("?ny=1", "");
  assert.equal(await page.locator("article").count(), 3, "Tre samarbeten ska ha skapats från listan");

  // Logga från match: det funkade, och då behåller vi det.
  await page.getByRole("navigation", { name: "Var testar du?" }).getByRole("link", { name: "Match" }).click();
  await page.waitForURL(/i=match/);
  const wanne = page.locator("article", { hasText: "Wanne" });
  await wanne.getByRole("button", { name: "Funkade", exact: true }).click();
  await wanne.getByText("Match 1 av 1").waitFor();
  await wanne.getByRole("button", { name: "Behåll – det funkar" }).click();
  await page.getByRole("heading", { name: /Funkar/ }).waitFor();

  // Funkar inte med den här spelaren – ta bort (sparas som minne).
  await page.locator("article", { hasText: "Hjarup" }).getByRole("button", { name: "Ta bort", exact: true }).click();
  await page.getByText("Borttagna (1)").waitFor();

  // Flera på en gång med komma.
  await page.fill("#names", "Dansk, Mulle");
  await page.getByRole("button", { name: "Lägg till samarbete" }).click();
  await page.getByText("2 samarbeten är tillagda.").waitFor();

  // Biblioteket: sök på samarbetet och se vem man kör det med.
  await page.goto(url("/samarbeten?visa=samarbete&q=wanne"));
  await page.getByText("#6 Kim").waitFor();
});

await check("Samarbete som träningsfokus – utvärderingen sparas som ett försök", async () => {
  await page.goto(teammateUrl);
  const aranas = page.locator("article", { hasText: "Aranäs" });
  await aranas.getByText(/Mer – ändra/).click();
  await aranas.getByRole("button", { name: "Gör till dagens träningsfokus" }).click();
  await page.waitForURL(/\/traning\/[0-9a-f-]+$/);
  await page.getByText("Samarbete med").waitFor();
  await page.getByRole("button", { name: "Utvärdera", exact: true }).click();
  await page.getByRole("button", { name: /^Ja/ }).click();
  await page.getByRole("button", { name: "Spara utvärdering" }).click();
  await page.waitForURL(/\/traning\?klar=1/);
  await page.goto(teammateUrl);
  await page.locator("article", { hasText: "Aranäs" }).getByText("Träning 1 av 1").waitFor();
});

await check("Historiken visar utvecklingen", async () => {
  await page.goto(url("/historik"));
  await page.getByText("Nytt huvudfokus: Kliva med kontroll som 3:a").waitFor();
  await page.getByText("Match mot Testlaget HK").count();
});

await check("Menyn minns senaste sidan, tomma fält skakar och borttaget kan ångras", async () => {
  const nav = page.getByRole("navigation", { name: "Huvudmeny" });
  await page.goto(url("/match"));
  await page.getByRole("main").getByRole("link", { name: /Testlaget HK/ }).click();
  await page.waitForURL(/\/match\/[0-9a-f-]+$/);
  const matchUrl = page.url();
  await nav.getByRole("link", { name: "Samarbeten" }).click();
  await page.waitForURL(/\/samarbeten/);
  await nav.getByRole("link", { name: "Aktivitet" }).click();
  await page.waitForURL((u) => u.href === matchUrl);

  // Plan minns fliken man var på senast (Historik i steget innan).
  await nav.getByRole("link", { name: "Plan" }).click();
  await page.waitForURL(/\/historik/);
  await page.getByRole("navigation", { name: "Planens delar" }).getByRole("link", { name: "Plan" }).click();
  await page.waitForURL(/\/plan$/);
  const addForm = page.locator("form[data-nudge]").first();
  await addForm.getByRole("button", { name: "Lägg till" }).click();
  assert.ok((await addForm.getAttribute("class")).includes("nudge"), "Tomt fält skakar inte");

  const chip = page.locator("li", { hasText: "Hårt skott" }).first();
  await chip.getByRole("button", { name: /Ta bort/ }).click();
  await page.getByRole("button", { name: "Ångra" }).click();
  await page.locator("li", { hasText: "Hårt skott" }).first().getByRole("button", { name: /Ta bort/ }).waitFor();
});

await check("Lag: gå med med tränarens kod och välj själv vad som delas", async () => {
  await page.goto(url("/profil/lag?kod=TEST2345"));
  assert.equal(await page.inputValue("#code"), "TEST-2345");
  await page.getByLabel(/Samarbeten/).check();
  await page.getByRole("button", { name: "Gå med" }).click();
  await page.waitForURL(/\/profil\/lag\?med=/);
  await page.getByText("Du är med i F13 Testlaget").waitFor();

  // Tränaren ser spelaren och samarbetena – men inte fokus (inte delat).
  const coachCtx = await browser.newContext({ ...devices["iPhone 13"] });
  await coachCtx.addInitScript(hideDevOverlay);
  const coach = await coachCtx.newPage();
  await coach.goto(url("/logga-in"));
  await coach.fill("#email", "tranare@gameplan.test");
  await coach.fill("#password", "gameplan123");
  await coach.getByRole("button", { name: "Logga in" }).click();
  await coach.waitForURL(/\/tranare/);
  await coach.goto(url("/tranare/55555555-5555-4555-8555-555555555555"));
  const card = coach.locator("div.glass").filter({ has: coach.getByText("Testa", { exact: true }) });
  await card.getByText("Delar inte sitt fokus").waitFor();
  await card.getByText("Aranäs").first().waitFor();
  assert.ok(!(await card.innerText()).includes("Hjarup"), "Borttagna samarbeten ska inte delas");
  await coachCtx.close();

  // Lämna gruppen igen.
  page.once("dialog", (d) => d.accept());
  await page.getByRole("button", { name: "Lämna gruppen" }).click();
  await page.waitForURL(/lamnat=1/);
});

await check("Export innehåller bara egen data", async () => {
  const res = await page.request.get(url("/profil/export"));
  assert.equal(res.status(), 200);
  const data = await res.json();
  assert.equal(data.profile.display_name, "Testa");
  assert.deepEqual(data.profile.attack_positions.sort(), ["H6", "H9"]);
  assert.deepEqual(data.profile.defense_positions, ["P3"]);
  assert.equal(data.focus_areas.length, 2);
  assert.equal(data.training_sessions.length, 2);
  assert.equal(data.teammates.length, 1);
  assert.equal(data.teammates[0].plays.length, 5);
  assert.equal(data.teammates[0].plays.flatMap((p) => p.tries).length, 2);
  assert.equal(data.matches[0].notes.length, 2);
  assert.ok(!JSON.stringify(data).includes("HEMLIGT"), "Exporten innehåller annan användares data!");
});

await check("Radera kontot", async () => {
  await page.goto(url("/profil"));
  await page.getByText("Radera konto").click();
  await page.fill("#confirm", "RADERA");
  await page.getByRole("button", { name: "Radera mitt konto" }).click();
  await page.waitForURL(/\/\?raderad=1/);
  await page.goto(url("/logga-in"));
  await page.fill("#email", email);
  await page.fill("#password", password);
  await page.getByRole("button", { name: "Logga in" }).click();
  await page.getByText("Fel e-postadress eller lösenord.").waitFor();
});

await browser.close();
if (errors.length) {
  console.error("Fel i webbläsaren:\n" + errors.join("\n"));
  process.exit(1);
}
console.log(`\nAlla ${step} steg gick igenom.`);
