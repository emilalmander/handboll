import { describe, expect, it } from "vitest";
import {
  CATEGORIES,
  SITUATIONS,
  getCategory,
  hasPositionsFor,
  isRelevantFor,
  pickInspiration,
  searchSituations,
  situationsFor,
} from "@/content/situationer";
import { ATTACK_CODES, DEFENSE_CODES } from "@/lib/positions";

describe("situationsbanken – innehållets kvalitet", () => {
  it("har unika slugs i rätt format", () => {
    const slugs = SITUATIONS.map((s) => s.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const slug of slugs) expect(slug).toMatch(/^[a-z0-9-]{1,80}$/);
  });

  it("varje situation har giltig kategori, beskrivning, frågor och exempel", () => {
    for (const s of SITUATIONS) {
      expect(getCategory(s.category), s.slug).toBeDefined();
      expect(s.title.length, s.slug).toBeGreaterThan(3);
      expect(s.description.length, s.slug).toBeGreaterThan(10);
      expect(s.questions.length, s.slug).toBeGreaterThanOrEqual(2);
      expect(s.examples.length, s.slug).toBeGreaterThanOrEqual(2);
    }
  });

  it("positioner matchar kategorins sida (anfall/försvar)", () => {
    for (const s of SITUATIONS) {
      const side = getCategory(s.category)!.side;
      for (const p of s.positions ?? []) {
        if (side === "attack") expect(ATTACK_CODES as string[], s.slug).toContain(p);
        if (side === "defense") expect(DEFENSE_CODES as string[], s.slug).toContain(p);
      }
      if (side === "general") expect(s.positions, s.slug).toBeUndefined();
    }
  });

  it("varje kategori har innehåll och alla positioner har situationer", () => {
    for (const c of CATEGORIES) {
      expect(SITUATIONS.some((s) => s.category === c.key), c.key).toBe(true);
    }
    for (const code of ATTACK_CODES) {
      const n = situationsFor({ attackPositions: [code], defensePositions: [], handedness: null }).filter(
        (s) => getCategory(s.category)!.side === "attack",
      ).length;
      expect(n, `anfall ${code}`).toBeGreaterThanOrEqual(3);
    }
    for (const code of DEFENSE_CODES) {
      const n = situationsFor({ attackPositions: [], defensePositions: [code], handedness: null }).filter(
        (s) => getCategory(s.category)!.side === "defense",
      ).length;
      expect(n, `försvar ${code}`).toBeGreaterThanOrEqual(3);
    }
  });
});

describe("anpassning efter position och spelhand", () => {
  const leftyRightBack = { attackPositions: ["H9"], defensePositions: ["P2"], handedness: "left" as const };
  const rightyRightBack = { ...leftyRightBack, handedness: "right" as const };

  it("vänsterhänt högernia ser vänsterhänta situationer men inte högerhänta", () => {
    const slugs = situationsFor(leftyRightBack).map((s) => s.slug);
    expect(slugs).toContain("h9-vansterhant-skottlage");
    expect(slugs).not.toContain("h9-hogerhant-angrepp");
  });

  it("högerhänt högernia får motsatt urval", () => {
    const slugs = situationsFor(rightyRightBack).map((s) => s.slug);
    expect(slugs).toContain("h9-hogerhant-angrepp");
    expect(slugs).not.toContain("h9-vansterhant-skottlage");
  });

  it("anfalls- och försvarspositioner filtreras oberoende", () => {
    const player = { attackPositions: ["V9"], defensePositions: ["P3"], handedness: null };
    const slugs = situationsFor(player).map((s) => s.slug);
    expect(slugs).toContain("p3-linjespelaren"); // försvar: 3:a
    expect(slugs).not.toContain("p1-styra-sexan"); // försvar: 1:a
    expect(slugs).toContain("angripa-luckan"); // anfall: nia
    expect(slugs).not.toContain("ls-hitta-ytan"); // anfall: linjespelare
  });

  it("mentala och fysiska fokus gäller alla", () => {
    const keeper = { attackPositions: ["MV"], defensePositions: ["MV"], handedness: null };
    const slugs = situationsFor(keeper).map((s) => s.slug);
    expect(slugs).toContain("reagera-efter-misstag");
    expect(slugs).toContain("fysiskt-acceleration");
    expect(slugs).toContain("mv-straffkast");
    expect(isRelevantFor(SITUATIONS.find((s) => s.slug === "angripa-luckan")!, keeper)).toBe(false);
  });

  it("vet om någon saknar positioner på en sida (t.ex. en tränare)", () => {
    const coach = { attackPositions: [], defensePositions: [], handedness: null };
    expect(hasPositionsFor("attack", coach)).toBe(false);
    expect(hasPositionsFor("defense", coach)).toBe(false);
    expect(hasPositionsFor("general", coach)).toBe(true);
    const onlyAttack = { attackPositions: ["V9"], defensePositions: [], handedness: null };
    expect(hasPositionsFor("attack", onlyAttack)).toBe(true);
    expect(hasPositionsFor("defense", onlyAttack)).toBe(false);
  });
});

describe("inspiration och sök", () => {
  it("inspirationen är stabil för samma dag och unik inom urvalet", () => {
    const a = pickInspiration(SITUATIONS, "seed-1", 3).map((s) => s.slug);
    const b = pickInspiration(SITUATIONS, "seed-1", 3).map((s) => s.slug);
    expect(a).toEqual(b);
    expect(new Set(a).size).toBe(3);
  });

  it("sök hittar på titel och exempel", () => {
    expect(searchSituations(SITUATIONS, "kliver").length).toBeGreaterThan(0);
    expect(searchSituations(SITUATIONS, "zzzz-finns-inte")).toHaveLength(0);
  });
});
