// =====================================================================
// Integritetstest: kontrollerar att databasens behörighetsregler (RLS)
// hindrar att data läcker mellan konton. Testerna går via samma API som
// appen använder, med två riktiga testkonton från supabase/seed.sql.
//
// Kör: npx supabase db reset && npm run test:rls
// =====================================================================
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { beforeAll, describe, expect, it } from "vitest";
import type { Database } from "@/lib/database.types";

const URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "http://127.0.0.1:54321";
const KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "sb_publishable_ACJWlzQHlZjBrEguHvfOxg_3BJgxAaH";

const ALEX = "11111111-1111-4111-8111-111111111111";
const SAM = "22222222-2222-4222-8222-222222222222";

const TABLES = [
  "profiles",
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
  "nudge_dismissals",
  "teammates",
  "teammate_plays",
  "play_tries",
  "groups",
  "group_members",
  "feedback_requests",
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
let alexIds: { focus: string; plan: string; match: string; note: string; teammate: string; play: string };

beforeAll(async () => {
  alex = await signedIn("spelare@gameplan.test");
  sam = await signedIn("annan@gameplan.test");
  const [{ data: focus }, { data: plan }, { data: match }, { data: note }, { data: teammate }, { data: play }] =
    await Promise.all([
      alex.from("focus_areas").select("id").is("ended_at", null).eq("level", "main").single(),
      alex.from("weekly_plans").select("id").limit(1).single(),
      alex.from("matches").select("id").limit(1).single(),
      alex.from("match_notes").select("id").limit(1).single(),
      alex.from("teammates").select("id").limit(1).single(),
      alex.from("teammate_plays").select("id").limit(1).single(),
    ]);
  alexIds = {
    focus: focus!.id,
    plan: plan!.id,
    match: match!.id,
    note: note!.id,
    teammate: teammate!.id,
    play: play!.id,
  };
});

describe("anonyma besökare", () => {
  it.each(TABLES)("kan inte läsa %s", async (table) => {
    const { error } = await client().from(table).select("*");
    expect(error?.code).toBe("42501");
  });

  it("kan inte radera konton", async () => {
    const { error } = await client().rpc("delete_my_account");
    expect(error).not.toBeNull();
  });
});

describe("en inloggad spelare kan inte läsa någon annans data", () => {
  it.each(TABLES)("%s innehåller bara egna rader", async (table) => {
    const { data, error } = await sam.from(table).select("*");
    expect(error).toBeNull();
    for (const row of data ?? []) {
      const owner = "user_id" in row ? row.user_id : (row as { id: string }).id;
      expect(owner).toBe(SAM);
    }
  });

  it("ser inte Alex fokus ens med känt id", async () => {
    const { data } = await sam.from("focus_areas").select("*").eq("id", alexIds.focus);
    expect(data).toEqual([]);
  });

  it("export innehåller bara egen data", async () => {
    const { data, error } = await sam.rpc("export_my_data");
    expect(error).toBeNull();
    const text = JSON.stringify(data);
    expect(text).not.toContain(ALEX);
    expect(text).not.toContain("fotarbete");
    expect(text).toContain("HEMLIGT: Sams huvudfokus");
    expect(text).toContain("HEMLIGT: Sams samarbete");
    expect(text).not.toContain("Wanne");
  });

  it("Alex ser inte Sams hemliga uppgifter", async () => {
    const { data } = await alex.rpc("export_my_data");
    expect(JSON.stringify(data)).not.toContain("HEMLIGT");
  });
});

describe("en inloggad spelare kan inte ändra någon annans data", () => {
  it("uppdatering av annans fokus påverkar inga rader", async () => {
    const { data } = await sam.from("focus_areas").update({ title: "Kapat" }).eq("id", alexIds.focus).select();
    expect(data).toEqual([]);
    const { data: still } = await alex.from("focus_areas").select("title").eq("id", alexIds.focus).single();
    expect(still?.title).not.toBe("Kapat");
  });

  it("radering av annans match påverkar inga rader", async () => {
    const { data } = await sam.from("matches").delete().eq("id", alexIds.match).select();
    expect(data).toEqual([]);
    const { data: still } = await alex.from("matches").select("id").eq("id", alexIds.match);
    expect(still).toHaveLength(1);
  });

  it("kan inte skapa rader i någon annans namn", async () => {
    const { error } = await sam.from("player_traits").insert({ user_id: ALEX, kind: "strength", text: "Planterad" });
    expect(error?.code).toBe("42501");
  });

  it("kan inte koppla egna rader till någon annans veckoplan eller match", async () => {
    const item = await sam.from("weekly_plan_items").insert({ plan_id: alexIds.plan, title: "Intrång" });
    expect(item.error).not.toBeNull();
    const note = await sam.from("match_notes").insert({ match_id: alexIds.match, category: "memo", content: "Intrång" });
    expect(note.error).not.toBeNull();
  });

  it("kan inte lägga samarbeten eller försök på någon annans medspelare", async () => {
    const play = await sam.from("teammate_plays").insert({ teammate_id: alexIds.teammate, name: "Intrång" });
    expect(play.error).not.toBeNull();
    const tryRow = await sam.from("play_tries").insert({ play_id: alexIds.play, context: "match", outcome: "bad" });
    expect(tryRow.error).not.toBeNull();
    const session = await sam.from("training_sessions").insert({ focus_title: "Test", teammate_play_id: alexIds.play });
    expect(session.error).not.toBeNull();
  });

  it("kan inte ta bort eller ändra någon annans samarbeten", async () => {
    const del = await sam.from("teammates").delete().eq("id", alexIds.teammate).select();
    expect(del.data).toEqual([]);
    const upd = await sam.from("teammate_plays").update({ status: "dropped" }).eq("id", alexIds.play).select();
    expect(upd.data).toEqual([]);
    const { data: still } = await alex.from("teammate_plays").select("id").eq("id", alexIds.play);
    expect(still).toHaveLength(1);
  });

  it("kan inte länka till någon annans fokusområde", async () => {
    const { error } = await sam
      .from("training_sessions")
      .insert({ focus_title: "Test", focus_area_id: alexIds.focus });
    expect(error).not.toBeNull();
  });

  it("kan inte göra någon annans fokus till huvudfokus", async () => {
    const { error } = await sam.rpc("promote_focus", { target: alexIds.focus });
    expect(error?.message).toContain("hittades inte");
  });

  it("kan inte ändra sin egen roll (t.ex. till tränare)", async () => {
    const { error } = await sam.from("profiles").update({ role: "coach" } as never).eq("id", SAM);
    expect(error?.code).toBe("42501");
  });

  it("kan inte göra sig själv till tränare vid registrering", async () => {
    const c = client();
    const email = `roll-${Date.now()}@gameplan.test`;
    const { data, error } = await c.auth.signUp({
      email,
      password: "gameplan123",
      options: { data: { display_name: "Testar roll", privacy_ack: "true", role: "coach" } },
    });
    expect(error).toBeNull();
    const { data: profile } = await c.from("profiles").select("role").eq("id", data.user!.id).single();
    expect(profile?.role).toBe("player");
    await c.rpc("delete_my_account");
  });

  it("kan inte skriva egna ögonblicksbilder av identiteten", async () => {
    const { error } = await sam.from("identity_snapshots").insert({ user_id: SAM });
    expect(error?.code).toBe("42501");
  });
});

describe("dataregler i databasen", () => {
  it("högst ett aktivt huvudfokus", async () => {
    const { error } = await sam.from("focus_areas").insert({ level: "main", area: "attack", title: "Andra huvudfokus" });
    expect(error?.code).toBe("23505");
  });

  it("högst tre kompletterande fokus", async () => {
    const rows = ["A", "B", "C", "D"].map((t) => ({ level: "complement", area: "mental", title: `Komplement ${t}` }));
    const ok = await sam.from("focus_areas").insert(rows.slice(0, 3)).select("id");
    expect(ok.error).toBeNull();
    const tooMany = await sam.from("focus_areas").insert(rows[3]);
    expect(tooMany.error?.message).toContain("högst tre");
    await sam.from("focus_areas").delete().in("id", ok.data!.map((r) => r.id));
  });

  it("byte av huvudfokus fungerar även med tre kompletterande", async () => {
    const created = await sam
      .from("focus_areas")
      .insert(["X", "Y", "Z"].map((t) => ({ level: "complement", area: "mental", title: `Byte ${t}` })))
      .select("id");
    expect(created.error).toBeNull();
    const target = created.data![0].id;
    const { error } = await sam.rpc("promote_focus", { target });
    expect(error).toBeNull();
    const { data: main } = await sam.from("focus_areas").select("id").eq("level", "main").is("ended_at", null).single();
    expect(main?.id).toBe(target);
    // Återställ
    const { data: oldMain } = await sam.from("focus_areas").select("id").eq("title", "HEMLIGT: Sams huvudfokus").single();
    await sam.rpc("promote_focus", { target: oldMain!.id });
    await sam.from("focus_areas").delete().in("id", created.data!.map((r) => r.id));
  });

  it("en medspelare måste ha nummer eller namn, och status/utfall är fasta val", async () => {
    const none = await alex.from("teammates").insert({ role: "Okänd" });
    expect(none.error?.code).toBe("23514");
    const badNumber = await alex.from("teammates").insert({ shirt_number: 120 });
    expect(badNumber.error?.code).toBe("23514");
    const badStatus = await alex.from("teammate_plays").update({ status: "kanske" }).eq("id", alexIds.play);
    expect(badStatus.error?.code).toBe("23514");
    const badOutcome = await alex.from("play_tries").insert({ play_id: alexIds.play, context: "match", outcome: "super" });
    expect(badOutcome.error?.code).toBe("23514");
  });

  it("positioner valideras (anfall och försvar separat)", async () => {
    const { error } = await sam.from("profiles").update({ defense_positions: ["V9"] }).eq("id", SAM);
    expect(error?.code).toBe("23514");
  });
});
