import { describe, expect, it } from "vitest";
import {
  parsePlayNames,
  statusSuggestion,
  teammateMeta,
  teammateTitle,
  tryStats,
  tryStatsText,
} from "@/lib/samarbeten";

describe("parsePlayNames", () => {
  it("klarar en inklistrad lista med streck och punkter", () => {
    expect(parsePlayNames("-Rullebryt\n- Turkiet\n• Hjarup Emil\n")).toEqual(["Rullebryt", "Turkiet", "Hjarup Emil"]);
  });

  it("delar på komma och tar bort dubbletter oavsett stor bokstav", () => {
    expect(parsePlayNames("Wanne, Aranäs, wanne ,  ")).toEqual(["Wanne", "Aranäs"]);
  });

  it("begränsar längd och antal", () => {
    expect(parsePlayNames("x".repeat(80))[0]).toHaveLength(60);
    expect(parsePlayNames(Array.from({ length: 30 }, (_, i) => `S${i}`).join("\n"))).toHaveLength(20);
  });
});

describe("medspelare", () => {
  it("visas med nummer och/eller namn", () => {
    expect(teammateTitle({ shirt_number: 6, name: "Märta" })).toBe("#6 Märta");
    expect(teammateTitle({ shirt_number: 9, name: null })).toBe("#9");
    expect(teammateTitle({ shirt_number: null, name: "Alma" })).toBe("Alma");
    expect(teammateTitle({ shirt_number: 0, name: null })).toBe("#0");
  });

  it("beskrivs med position, spelhand och typ", () => {
    expect(teammateMeta({ shirt_number: 9, name: null, position: "H9", handedness: "right", role: null })).toBe(
      "Högernia · högerhänt",
    );
    expect(teammateMeta({ shirt_number: 3, name: null, position: null, handedness: null, role: "Mittsex" })).toBe(
      "Mittsex",
    );
  });
});

describe("försök", () => {
  const tries = [
    { context: "training", outcome: "good" },
    { context: "training", outcome: "bad" },
    { context: "match", outcome: "good" },
  ];

  it("räknar hur ofta det funkat på träning och match", () => {
    const s = tryStats(tries);
    expect(s).toMatchObject({ total: 3, good: 2, bad: 1, training: { total: 2, good: 1 }, match: { total: 1, good: 1 } });
    expect(tryStatsText(s)).toBe("Träning 1 av 2 · Match 1 av 1");
    expect(tryStatsText(tryStats([]))).toBe("Inte testat än");
  });

  it("föreslår att behålla när det oftast funkar", () => {
    expect(statusSuggestion("testing", tryStats(tries))?.to).toBe("works");
  });

  it("föreslår att ta bort när det aldrig funkat", () => {
    const bad = [
      { context: "training", outcome: "bad" },
      { context: "match", outcome: "bad" },
      { context: "training", outcome: "mixed" },
    ];
    expect(statusSuggestion("testing", tryStats(bad))?.to).toBe("dropped");
  });

  it("föreslår inget utan tillräckligt underlag eller när beslutet redan är taget", () => {
    expect(statusSuggestion("testing", tryStats(tries.slice(0, 2)))).toBeNull();
    expect(statusSuggestion("works", tryStats(tries))).toBeNull();
  });
});
