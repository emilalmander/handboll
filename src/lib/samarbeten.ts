// Samarbeten – spelarens minnesbank över samarbeten med enskilda medspelare.
// Rena hjälpfunktioner (inga databasanrop) så att de går att enhetstesta.

import type { Tone } from "@/lib/labels";
import { attackLabel, handednessLabel, type Handedness } from "@/lib/positions";

export type PlayStatus = "testing" | "works" | "dropped";
export type TryOutcome = "good" | "mixed" | "bad";
export type TryContext = "training" | "match";

export const PLAY_STATUS: Record<PlayStatus, { label: string; tone: Tone; hint: string }> = {
  works: { label: "Funkar", tone: "lime", hint: "Behålls – det här kan ni." },
  testing: { label: "Testar", tone: "sky", hint: "Prova på träning och match och se hur det går." },
  dropped: { label: "Borttaget", tone: "neutral", hint: "Funkade inte med den här medspelaren – sparas som minne." },
};

/** Ordning i listor: det som funkar först, sedan det som testas. */
export const STATUS_ORDER: PlayStatus[] = ["works", "testing", "dropped"];

export const TRY_OUTCOME: Record<TryOutcome, { label: string; tone: Tone }> = {
  good: { label: "Funkade", tone: "lime" },
  mixed: { label: "Sådär", tone: "amber" },
  bad: { label: "Funkade inte", tone: "neutral" },
};

export const TRY_CONTEXT: Record<TryContext, string> = {
  training: "Träning",
  match: "Match",
};

/** Träningens utvärdering → försök med samarbetet. */
export const OUTCOME_FROM_TRAINING: Record<"yes" | "partly" | "no", TryOutcome> = {
  yes: "good",
  partly: "mixed",
  no: "bad",
};

type TeammateLike = {
  shirt_number: number | null;
  name: string | null;
  position?: string | null;
  handedness?: string | null;
  role?: string | null;
};

/** "#6 Vera", "#11" eller "Vera". */
export function teammateTitle(t: TeammateLike): string {
  const nr = t.shirt_number !== null && t.shirt_number !== undefined ? `#${t.shirt_number}` : "";
  return [nr, t.name ?? ""].filter(Boolean).join(" ") || "Medspelare";
}

/** "Mittnia · högerhänt · Genombrottsspelare" */
export function teammateMeta(t: TeammateLike): string {
  return [
    attackLabel(t.position),
    handednessLabel((t.handedness as Handedness | null) ?? null).toLowerCase(),
    t.role ?? "",
  ]
    .filter(Boolean)
    .join(" · ");
}

export type TryLike = { context: string; outcome: string };

export type TryStats = {
  total: number;
  good: number;
  mixed: number;
  bad: number;
  training: { total: number; good: number };
  match: { total: number; good: number };
};

export function tryStats(tries: TryLike[]): TryStats {
  const s: TryStats = {
    total: 0,
    good: 0,
    mixed: 0,
    bad: 0,
    training: { total: 0, good: 0 },
    match: { total: 0, good: 0 },
  };
  for (const t of tries) {
    s.total++;
    if (t.outcome === "good") s.good++;
    else if (t.outcome === "mixed") s.mixed++;
    else if (t.outcome === "bad") s.bad++;
    const ctx = t.context === "match" ? s.match : s.training;
    ctx.total++;
    if (t.outcome === "good") ctx.good++;
  }
  return s;
}

/** "Träning 2 av 3 · Match 1 av 1" – hur ofta det funkade. */
export function tryStatsText(s: TryStats): string {
  if (s.total === 0) return "Inte testat än";
  const parts: string[] = [];
  if (s.training.total) parts.push(`Träning ${s.training.good} av ${s.training.total}`);
  if (s.match.total) parts.push(`Match ${s.match.good} av ${s.match.total}`);
  return parts.join(" · ");
}

/**
 * Ett varsamt förslag när det finns tillräckligt underlag. Spelaren bestämmer
 * alltid själv – appen föreslår bara.
 */
export function statusSuggestion(status: PlayStatus, s: TryStats): { to: PlayStatus; text: string } | null {
  if (status !== "testing" || s.total < 3) return null;
  if (s.good / s.total >= 2 / 3) return { to: "works", text: "Det har funkat de flesta gånger. Vill du behålla det?" };
  if (s.good === 0 && s.bad >= 2) {
    return {
      to: "dropped",
      text: "Det har inte funkat än. Ändra något och testa igen – eller ta bort det med den här medspelaren.",
    };
  }
  return null;
}

/**
 * Gör om en inklistrad lista till namn på samarbeten. Klarar rader som
 * "-Rullebryt", "• Turkiet" och "Wanne, Aranäs".
 */
export function parsePlayNames(text: string, max = 20): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of text.split(/[\n,;]+/)) {
    const name = raw
      .replace(/^[\s\-–—•*·]+/, "")
      .trim()
      .slice(0, 60);
    const key = name.toLocaleLowerCase("sv");
    if (!name || seen.has(key)) continue;
    seen.add(key);
    out.push(name);
    if (out.length >= max) break;
  }
  return out;
}
