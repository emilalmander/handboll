// =====================================================================
// Integritetstest för lag och tränare. Kontrollerar att tränaren bara ser
// det spelaren själv valt att dela, att gruppmedlemmar inte ser varandra
// och att andra konton inte ser något alls.
//
// Kör: npx supabase db reset && npm run test:rls
// =====================================================================
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Database } from "@/lib/database.types";

const URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "http://127.0.0.1:54321";
const KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "sb_publishable_ACJWlzQHlZjBrEguHvfOxg_3BJgxAaH";

const ALEX = "11111111-1111-4111-8111-111111111111";
const SAM = "22222222-2222-4222-8222-222222222222";
const GROUP = "55555555-5555-4555-8555-555555555555";

const PLAYER_TABLES = [
  "player_identity",
  "identity_snapshots",
  "player_traits",
  "focus_areas",
  "weekly_plans",
  "weekly_plan_items",
  "training_sessions",
  "matches",
  "match_notes",
  "match_reflections",
  "custom_situations",
  "teammates",
  "teammate_plays",
  "play_tries",
] as const;

type Client = SupabaseClient<Database>;

function client(): Client {
  return createClient<Database>(URL, KEY, { auth: { persistSession: false, autoRefreshToken: false } });
}

async function signedIn(email: string): Promise<Client> {
  const c = client();
  const { error } = await c.auth.signInWithPassword({ email, password: "gameplan123" });
  if (error) throw new Error(`Kunde inte logga in ${email}: ${error.message}. Har du kört "npx supabase db reset"?`);
  return c;
}

let alex: Client;
let sam: Client;
let kim: Client;
let robin: Client;

async function overview(c: Client = kim) {
  const { data, error } = await c.rpc("group_overview", { gid: GROUP });
  expect(error).toBeNull();
  return data ?? [];
}

beforeAll(async () => {
  [alex, sam, kim, robin] = await Promise.all([
    signedIn("spelare@gameplan.test"),
    signedIn("annan@gameplan.test"),
    signedIn("tranare@gameplan.test"),
    signedIn("tranare2@gameplan.test"),
  ]);
});

afterAll(async () => {
  // Lämna databasen som seed-filen skapade den.
  await alex.from("group_members").update({ share_activity: true, share_focus: true, share_plays: true }).eq("group_id", GROUP);
  await sam.from("group_members").delete().eq("user_id", SAM);
});

describe("tränaren", () => {
  it("har inga läsrättigheter till spelarens tabeller", async () => {
    for (const table of PLAYER_TABLES) {
      const { data } = await kim.from(table).select("*");
      expect(data ?? [], table).toEqual([]);
    }
    const { data: profiles } = await kim.from("profiles").select("id");
    expect(profiles?.map((p) => p.id)).not.toContain(ALEX);
  });

  it("ser det Alex delar – men inte reflektioner, identitet eller anteckningar", async () => {
    const rows = await overview();
    expect(rows).toHaveLength(1);
    const [row] = rows;
    expect(row.user_id).toBe(ALEX);
    expect(row.display_name).toBe("Alex #10");
    expect(row.trainings_this_week).toBeTypeOf("number");
    expect(JSON.stringify(row.focus)).toContain("Aktivt fotarbete som 2:a");
    expect(JSON.stringify(row.plays)).toContain("Wanne");
    const text = JSON.stringify(rows);
    expect(text).not.toContain("korsar fötterna"); // träningsreflektion
    expect(text).not.toContain("Två bra inspel"); // matchreflektion
    expect(text).not.toContain("uppvärmningen"); // veckans tankar
    expect(text).not.toContain("limitation"); // fokusets utgångspunkt
    expect(text).not.toContain("dropped"); // borttagna samarbeten
  });

  it("ser ingenting när Alex stänger av delningen", async () => {
    const { error } = await alex
      .from("group_members")
      .update({ share_activity: false, share_focus: false, share_plays: false })
      .eq("group_id", GROUP);
    expect(error).toBeNull();
    const [row] = await overview();
    expect(row.trainings_this_week).toBeNull();
    expect(row.last_active).toBeNull();
    expect(row.focus).toBeNull();
    expect(row.plays).toBeNull();
    expect(JSON.stringify(row)).not.toContain("fotarbete");
    await alex.from("group_members").update({ share_activity: true, share_focus: true, share_plays: true }).eq("group_id", GROUP);
  });

  it("kan inte ändra spelarens delningsval", async () => {
    await alex.from("group_members").update({ share_plays: false }).eq("group_id", GROUP);
    await kim.from("group_members").update({ share_plays: true }).eq("user_id", ALEX);
    const { data } = await alex.from("group_members").select("share_plays").eq("group_id", GROUP).single();
    expect(data?.share_plays).toBe(false);
    await alex.from("group_members").update({ share_plays: true }).eq("group_id", GROUP);
  });

  it("kan inte gå med i sin egen grupp", async () => {
    const { error } = await kim.rpc("join_group", { code: "TEST2345" });
    expect(error?.message).toContain("tränare");
  });
});

describe("andra konton", () => {
  it("en annan tränare ser varken grupp, medlemmar, översikt eller återkoppling", async () => {
    expect(await overview(robin)).toEqual([]);
    for (const table of ["groups", "group_members", "feedback_requests"] as const) {
      const { data } = await robin.from(table).select("*");
      expect(data, table).toEqual([]);
    }
  });

  it("en spelare utanför gruppen ser ingenting och kan inte be om återkoppling", async () => {
    expect(await overview(sam)).toEqual([]);
    const { data } = await sam.from("groups").select("*");
    expect(data).toEqual([]);
    const { error } = await sam.from("feedback_requests").insert({ group_id: GROUP, message: "Hej" });
    expect(error).not.toBeNull();
  });

  it("en spelare kan inte skapa grupper", async () => {
    const { error } = await sam.from("groups").insert({ name: "Eget lag", invite_code: "ABCDEFGH" });
    expect(error?.code).toBe("42501");
  });

  it("anonyma kan inte gå med eller se översikten", async () => {
    const join = await client().rpc("join_group", { code: "TEST2345" });
    expect(join.error).not.toBeNull();
    const over = await client().rpc("group_overview", { gid: GROUP });
    expect(over.error).not.toBeNull();
  });
});

describe("gå med, dela och lämna", () => {
  it("fel kod ger ett tydligt fel", async () => {
    const { error } = await sam.rpc("join_group", { code: "XXXX-XXXX" });
    expect(error?.message).toContain("Ingen grupp");
  });

  it("Sam går med (koden får skrivas med gemener och bindestreck) och delar bara aktivitet", async () => {
    const { data, error } = await sam.rpc("join_group", { code: "test-2345", member_name: "Sam", activity: true });
    expect(error).toBeNull();
    expect(data).toBe(GROUP);

    const { data: groups } = await sam.from("groups").select("name");
    expect(groups).toEqual([{ name: "F13 Testlaget" }]);

    // Medlemmar ser inte varandra.
    const { data: members } = await sam.from("group_members").select("user_id");
    expect(members).toEqual([{ user_id: SAM }]);
    const { data: requests } = await sam.from("feedback_requests").select("*");
    expect(requests).toEqual([]);

    const rows = await overview();
    const samRow = rows.find((r) => r.user_id === SAM)!;
    expect(samRow.trainings_this_week).toBe(0);
    expect(samRow.focus).toBeNull();
    expect(samRow.plays).toBeNull();
    expect(JSON.stringify(rows)).not.toContain("HEMLIGT");
  });

  it("även med delning på syns bara rubriker – inte identitet eller begränsningar", async () => {
    await sam.from("group_members").update({ share_focus: true, share_plays: true }).eq("group_id", GROUP);
    const samRow = (await overview()).find((r) => r.user_id === SAM)!;
    const text = JSON.stringify(samRow);
    expect(text).toContain("HEMLIGT: Sams huvudfokus");
    expect(text).not.toContain("Sams privata identitet");
    expect(text).not.toContain("Sams begränsning");
    // Samarbetet testas (status testing) och syns därför.
    expect(text).toContain("HEMLIGT: Sams samarbete");
  });

  it("Sam kan lämna gruppen – då syns hen inte längre", async () => {
    const { error } = await sam.from("group_members").delete().eq("group_id", GROUP);
    expect(error).toBeNull();
    const rows = await overview();
    expect(rows.map((r) => r.user_id)).toEqual([ALEX]);
    const { data } = await sam.from("groups").select("*");
    expect(data).toEqual([]);
  });

  it("tränaren kan ta bort en spelare ur gruppen", async () => {
    await sam.rpc("join_group", { code: "TEST2345" });
    const { error } = await kim.from("group_members").delete().eq("group_id", GROUP).eq("user_id", SAM);
    expect(error).toBeNull();
    const { data } = await sam.from("group_members").select("*");
    expect(data).toEqual([]);
  });

  it("raderas gruppen försvinner medlemskapen", async () => {
    const { data: g, error } = await robin.from("groups").insert({ name: "Tillfälligt", invite_code: "TMPGRP23" }).select("id").single();
    expect(error).toBeNull();
    await sam.rpc("join_group", { code: "TMPGRP23" });
    expect((await sam.from("group_members").select("*")).data).toHaveLength(1);
    await robin.from("groups").delete().eq("id", g!.id);
    expect((await sam.from("group_members").select("*")).data).toEqual([]);
  });

  it("koder måste vara giltiga och unika", async () => {
    const bad = await robin.from("groups").insert({ name: "Fel", invite_code: "abc" });
    expect(bad.error?.code).toBe("23514");
    const taken = await robin.from("groups").insert({ name: "Upptagen", invite_code: "TEST2345" });
    expect(taken.error?.code).toBe("23505");
  });
});

describe("återkoppling", () => {
  it("tränaren ser Alex begäran, och Alex kan inte ha två öppna", async () => {
    const { data } = await kim.from("feedback_requests").select("user_id, message").is("resolved_at", null);
    expect(data).toHaveLength(1);
    expect(data![0].user_id).toBe(ALEX);
    const second = await alex.from("feedback_requests").insert({ group_id: GROUP, message: "En till" });
    expect(second.error?.code).toBe("23505");
  });

  it("bara tränaren kan markera den som klar", async () => {
    const { data: open } = await alex.from("feedback_requests").select("id").is("resolved_at", null).single();
    await alex.from("feedback_requests").update({ resolved_at: new Date().toISOString() }).eq("id", open!.id);
    const still = await kim.from("feedback_requests").select("resolved_at").eq("id", open!.id).single();
    expect(still.data?.resolved_at).toBeNull();

    const done = await kim.from("feedback_requests").update({ resolved_at: new Date().toISOString() }).eq("id", open!.id).select("id");
    expect(done.data).toHaveLength(1);

    // Nu kan Alex be om ny återkoppling och ta tillbaka den.
    const again = await alex.from("feedback_requests").insert({ group_id: GROUP, message: "Ny fråga" }).select("id").single();
    expect(again.error).toBeNull();
    await alex.from("feedback_requests").delete().eq("id", again.data!.id);
    // Återställ seed-läget.
    await kim.from("feedback_requests").update({ resolved_at: null }).eq("id", open!.id);
  });

  it("tränaren kan svara, och databasen sätter svarstiden", async () => {
    const { data: open } = await alex.from("feedback_requests").select("id").is("resolved_at", null).single();

    // Svarstiden går inte att skriva själv.
    const forged = await kim.from("feedback_requests").update({ reply: "Hej", replied_at: "2000-01-01T00:00:00Z" }).eq("id", open!.id);
    expect(forged.error?.code).toBe("42501");

    const before = Date.now();
    const { data, error } = await kim
      .from("feedback_requests")
      .update({ reply: "  Vi pratar på torsdag.  " })
      .eq("id", open!.id)
      .select("reply, replied_at")
      .single();
    expect(error).toBeNull();
    expect(data?.reply).toBe("Vi pratar på torsdag.");
    expect(new Date(data!.replied_at!).getTime()).toBeGreaterThan(before - 60_000);

    // Spelaren ser svaret.
    const seen = await alex.from("feedback_requests").select("reply").eq("id", open!.id).single();
    expect(seen.data?.reply).toBe("Vi pratar på torsdag.");

    // Ett tomt svar tar bort svaret och svarstiden. Återställer seed-läget.
    const cleared = await kim.from("feedback_requests").update({ reply: " " }).eq("id", open!.id).select("reply, replied_at").single();
    expect(cleared.data).toEqual({ reply: null, replied_at: null });
  });

  it("spelaren kan inte svara sig själv, och en annan tränare kan inte svara", async () => {
    const { data: open } = await alex.from("feedback_requests").select("id").is("resolved_at", null).single();
    const own = await alex.from("feedback_requests").update({ reply: "Bra jobbat!" }).eq("id", open!.id).select("id");
    expect(own.data ?? []).toHaveLength(0);
    const other = await robin.from("feedback_requests").update({ reply: "Hej från ett annat lag" }).eq("id", open!.id).select("id");
    expect(other.data ?? []).toHaveLength(0);
    const { data } = await kim.from("feedback_requests").select("reply").eq("id", open!.id).single();
    expect(data?.reply).toBeNull();
  });

  it("andra ser varken frågan eller svaret", async () => {
    for (const c of [sam, robin]) {
      const { data } = await c.from("feedback_requests").select("*");
      expect(data ?? []).toEqual([]);
    }
  });

  it("tränaren kan inte skriva återkoppling i spelarens namn", async () => {
    const { error } = await kim.from("feedback_requests").insert({ group_id: GROUP, message: "Låtsas" });
    expect(error).not.toBeNull();
  });
});

describe("export", () => {
  it("spelarens export har medlemskap och delningsval, tränarens har grupperna men ingen spelardata", async () => {
    const { data: a } = await alex.rpc("export_my_data");
    const at = JSON.stringify(a);
    expect(at).toContain("F13 Testlaget");
    expect(at).toContain("share_plays");
    expect(at).not.toContain("TEST2345");

    const { data: k } = await kim.rpc("export_my_data");
    const kt = JSON.stringify(k);
    expect(kt).toContain("F13 Testlaget");
    expect(kt).not.toContain("Wanne");
    expect(kt).not.toContain("fotarbete");
  });
});
