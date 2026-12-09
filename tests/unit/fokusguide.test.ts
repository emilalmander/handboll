import { describe, expect, it } from "vitest";
import { AREA_EXAMPLES, focusSuggestions, reviewOptions } from "@/lib/focus-guide";
import { AREA_ORDER } from "@/lib/labels";

const traits = [
  { kind: "strength", text: "Hårt skott" },
  { kind: "strength", text: "Snabb i kontringar" },
  { kind: "limitation", text: "Tappar bollen under press" },
  { kind: "opportunity", text: "Spela mer med linjen" },
];

describe("Förslag på rubrik i guiden Nytt fokus", () => {
  it("visar spelarens egna punkter av vald sort först, sedan exempel för området", () => {
    const s = focusSuggestions("attack", "strength", traits);
    expect(s.slice(0, 2)).toEqual([
      { text: "Hårt skott", from: "plan" },
      { text: "Snabb i kontringar", from: "plan" },
    ]);
    expect(s.slice(2).every((x) => x.from === "example")).toBe(true);
    expect(s.length).toBeLessThanOrEqual(5);
  });

  it("utan vald sort används alla egna punkter, högst tre", () => {
    const s = focusSuggestions("defense", "", traits);
    expect(s.filter((x) => x.from === "plan").map((x) => x.text)).toEqual([
      "Hårt skott",
      "Snabb i kontringar",
      "Tappar bollen under press",
    ]);
  });

  it("inga dubbletter, även om en egen punkt råkar vara ett exempel", () => {
    const s = focusSuggestions("mental", "strength", [{ kind: "strength", text: "släppa misstag snabbt" }]);
    expect(s.filter((x) => x.text.toLowerCase() === "släppa misstag snabbt")).toHaveLength(1);
  });

  it("utan område och utan egna punkter blir det inga förslag", () => {
    expect(focusSuggestions("", "", [])).toEqual([]);
  });

  it("varje område har exempel", () => {
    for (const a of AREA_ORDER) expect(AREA_EXAMPLES[a].length).toBeGreaterThan(0);
  });
});

describe("När fokuset ska utvärderas", () => {
  it("snabbval från idag, och 'Bestäm senare' först", () => {
    const o = reviewOptions("2026-12-09", "attack");
    expect(o[0]).toEqual({ value: "", label: "Bestäm senare" });
    expect(o.slice(1)).toEqual([
      { value: "2026-12-23", label: "Om 2 veckor" },
      { value: "2027-01-06", label: "Om 4 veckor" },
      { value: "2027-01-20", label: "Om 6 veckor" },
    ]);
  });

  it("fysiskt fokus har längre perspektiv – inget val kortare än fyra veckor", () => {
    const o = reviewOptions("2026-12-09", "physical");
    expect(o.map((x) => x.label)).toEqual(["Bestäm senare", "Om 4 veckor", "Om 6 veckor", "Om 8 veckor"]);
  });
});
