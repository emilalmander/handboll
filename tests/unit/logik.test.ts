import { describe, expect, it } from "vitest";
import { z } from "zod";
import { followUpQuestions } from "@/lib/coach/questions";
import { addDays, isoWeekNumber, relativeDay, weekStartISO } from "@/lib/dates";
import { areaForCategory } from "@/lib/labels";
import { computeNudges } from "@/lib/nudges";
import { optionalUuid, safeNext, slug } from "@/lib/validation";

describe("datum", () => {
  it("veckan börjar på måndag", () => {
    expect(weekStartISO("2026-11-28")).toBe("2026-11-23"); // lördag → måndag
    expect(weekStartISO("2026-11-23")).toBe("2026-11-23");
    expect(weekStartISO("2026-11-29")).toBe("2026-11-23"); // söndag
  });
  it("ISO-veckonummer", () => {
    expect(isoWeekNumber("2026-11-28")).toBe(48);
    expect(isoWeekNumber("2027-01-01")).toBe(53);
    expect(isoWeekNumber("2026-01-01")).toBe(1);
  });
  it("relativa dagar på svenska", () => {
    expect(relativeDay("2026-11-28", "2026-11-28")).toBe("Idag");
    expect(relativeDay(addDays("2026-11-28", 3), "2026-11-28")).toBe("Om 3 dagar");
    expect(relativeDay("2026-11-27", "2026-11-28")).toBe("Igår");
  });
});

describe("frågemotorn", () => {
  it("ställer förtydligande frågor till ett vagt svar", () => {
    const q = followUpQuestions({ prompt: "focus-what", text: "Jag vill bli bättre på att attackera.", area: "attack" });
    expect(q[0]).toBe("Vad innebär det för dig – konkret?");
    expect(q).toContain("I vilka situationer vill du bli bättre?");
    expect(q.length).toBeLessThanOrEqual(3);
  });
  it("ställer inga frågor till ett tomt svar", () => {
    expect(followUpQuestions({ prompt: "focus-what", text: "  " })).toEqual([]);
  });
  it("hoppar över situationsfrågan när svaret redan nämner en situation", () => {
    const q = followUpQuestions({
      prompt: "focus-what",
      text: "När försvararen kliver högt mot mig vill jag oftare använda skottfinten och gå på insidan.",
      area: "attack",
    });
    expect(q).not.toContain("I vilka situationer vill du bli bättre?");
  });
});

describe("varsamma påminnelser", () => {
  const today = "2026-11-28";
  const session = (date: string, outcome: string | null) => ({
    session_date: date,
    outcome,
    focus_area_id: null,
    focus_title: "Fokus",
  });

  it("frågar varsamt när fokus upprepade gånger inte gått att arbeta med", () => {
    const nudges = computeNudges({
      sessions: [session("2026-11-26", "no"), session("2026-11-24", "no"), session("2026-11-21", "no")],
      main: null,
      complements: [],
      dismissals: new Map(),
      today,
    });
    expect(nudges.map((n) => n.kind)).toContain("focus-not-working");
  });

  it("inte efter en enstaka träning", () => {
    const nudges = computeNudges({ sessions: [session("2026-11-26", "no")], main: null, complements: [], dismissals: new Map(), today });
    expect(nudges).toHaveLength(0);
  });

  it("en avfärdad påminnelse kommer inte tillbaka på tre veckor", () => {
    const sessions = [session("2026-11-26", "no"), session("2026-11-24", "no"), session("2026-11-21", "no")];
    const recently = computeNudges({ sessions, main: null, complements: [], dismissals: new Map([["focus-not-working", "2026-11-20T10:00:00Z"]]), today });
    expect(recently).toHaveLength(0);
    const longAgo = computeNudges({ sessions, main: null, complements: [], dismissals: new Map([["focus-not-working", "2026-10-01T10:00:00Z"]]), today });
    expect(longAgo).toHaveLength(1);
  });

  it("påminner om att prata med tränaren efter sex veckor med samma huvudfokus", () => {
    const main = { id: "f1", title: "Fotarbete", level: "main", started_on: "2026-10-01", review_on: null };
    const nudges = computeNudges({ sessions: [], main, complements: [], dismissals: new Map(), today });
    expect(nudges.map((n) => n.kind)).toEqual(["talk-to-coach"]);
  });
});

describe("validering", () => {
  it("tillåter bara interna omdirigeringar", () => {
    expect(safeNext("/plan")).toBe("/plan");
    expect(safeNext("//evil.example")).toBe("/hem");
    expect(safeNext("https://evil.example")).toBe("/hem");
    expect(safeNext(undefined)).toBe("/hem");
  });

  it("valfria fält får saknas helt i formuläret", () => {
    const schema = z.object({ a: optionalUuid, b: slug });
    expect(schema.parse({})).toEqual({ a: null, b: null });
    expect(schema.parse({ a: "", b: "" })).toEqual({ a: null, b: null });
    expect(schema.safeParse({ b: "Ogiltig Slug!" }).success).toBe(false);
  });

  it("kategorier mappas till långsiktiga områden", () => {
    expect(areaForCategory("forsvar-hemjobb")).toBe("defense");
    expect(areaForCategory("anfall-samarbete")).toBe("collaboration");
    expect(areaForCategory("fysiskt")).toBe("physical");
    expect(areaForCategory("beteende")).toBe("mental");
  });
});
