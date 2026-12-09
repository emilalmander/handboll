// Stöd för guiden "Nytt fokus": korta förklaringar per område, förslag på
// rubriker och val av utvärderingsdatum. Ren logik – används både på servern
// och i webbläsaren.

import { addDays } from "./dates";
import type { Approach, Area } from "./labels";

/** Vad varje område brukar handla om – visas under valet. */
export const AREA_LEADS: Record<Area, string> = {
  attack: "Skott, finter, passningar och genombrott.",
  defense: "Fotarbete, kliva, brytningar och att läsa spelet.",
  collaboration: "Spelet med en eller flera medspelare.",
  mental: "Mod, fokus, kommunikation och att släppa misstag.",
  physical: "Snabbhet, styrka, kondition och att hålla sig hel.",
};

/** Exempel på rubriker per område – en hjälp när man inte vet var man ska börja. */
export const AREA_EXAMPLES: Record<Area, string[]> = {
  attack: ["Våga skjuta från distans", "Finta innan jag passar", "Hitta linjespelaren"],
  defense: ["Aktivt fotarbete i försvar", "Kliva i rätt läge", "Prata mer i försvaret"],
  collaboration: ["Växla med närmaste medspelare", "Spela fram linjespelaren", "Tydliga överlämningar"],
  mental: ["Släppa misstag snabbt", "Våga ta ansvar i viktiga lägen", "Peppa laget"],
  physical: ["Snabbare första steg", "Orka hela matchen", "Stabilare landningar"],
};

/** Exempel som visas i rubrikfältet innan man skrivit något. */
export const AREA_PLACEHOLDERS: Record<Area, string> = {
  attack: "T.ex. Våga skjuta från distans",
  defense: "T.ex. Aktivt fotarbete som 2:a",
  collaboration: "T.ex. Växla med närmaste medspelare",
  mental: "T.ex. Släppa misstag snabbt",
  physical: "T.ex. Snabbare första steg",
};

export type Suggestion = { text: string; from: "plan" | "example" };

/**
 * Förslag på rubrik: först det spelaren själv skrivit i sin plan (styrkor,
 * möjligheter eller begränsningar – helst samma sort som valts), sedan några
 * exempel för området. Inga dubbletter, högst `max` stycken.
 */
export function focusSuggestions(
  area: Area | "" | null,
  approach: Approach | "" | null,
  traits: { kind: string; text: string }[],
  max = 5,
): Suggestion[] {
  const own = approach ? traits.filter((t) => t.kind === approach) : traits;
  const out: Suggestion[] = [];
  const seen = new Set<string>();
  const add = (text: string, from: Suggestion["from"]) => {
    const key = text.trim().toLowerCase();
    if (!key || seen.has(key) || out.length >= max) return;
    seen.add(key);
    out.push({ text: text.trim(), from });
  };
  own.slice(0, 3).forEach((t) => add(t.text, "plan"));
  if (area) AREA_EXAMPLES[area].forEach((t) => add(t, "example"));
  return out;
}

export type ReviewOption = { value: string; label: string };

/**
 * Snabbval för när fokuset ska utvärderas. Fysiska fokusområden har ett
 * längre perspektiv, så där finns inte "om 2 veckor".
 */
export function reviewOptions(today: string, area: Area | "" | null): ReviewOption[] {
  const weeks = area === "physical" ? [4, 6, 8] : [2, 4, 6];
  return [
    { value: "", label: "Bestäm senare" },
    ...weeks.map((w) => ({ value: addDays(today, w * 7), label: `Om ${w} veckor` })),
  ];
}
