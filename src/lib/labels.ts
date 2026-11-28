import type { CategoryKey } from "@/content/situationer/types";

export type Area = "attack" | "defense" | "collaboration" | "mental" | "physical";
export type Approach = "strength" | "opportunity" | "limitation";
export type Outcome = "yes" | "partly" | "no";
export type Tone = "lime" | "sky" | "amber" | "ember" | "neutral";

export const AREAS: Record<Area, string> = {
  attack: "Anfall",
  defense: "Försvar",
  collaboration: "Samarbete",
  mental: "Mentalt & beteende",
  physical: "Fysiskt",
};

export const AREA_ORDER: Area[] = ["attack", "defense", "collaboration", "mental", "physical"];

// Pedagogisk ordning: styrkor först, sedan möjligheter, sist begränsningar.
export const APPROACHES: Record<Approach, { label: string; short: string; tone: Tone; lead: string }> = {
  strength: {
    label: "Utveckla en styrka",
    short: "Styrka",
    tone: "lime",
    lead: "Det du redan är bra på och kan bli ännu bättre på.",
  },
  opportunity: {
    label: "Utforska en möjlighet",
    short: "Möjlighet",
    tone: "sky",
    lead: "Nya sätt att använda dina styrkor – eller förmågor som inte kommit fram än.",
  },
  limitation: {
    label: "Bygga bort en begränsning",
    short: "Begränsning",
    tone: "amber",
    lead: "Det som hindrar dig från att nå din potential.",
  },
};

export const APPROACH_ORDER: Approach[] = ["strength", "opportunity", "limitation"];

export const TRAIT_LABELS: Record<Approach, { title: string; plural: string; question: string; placeholder: string }> = {
  strength: {
    title: "Styrka",
    plural: "Styrkor",
    question: "Vad är du bra på?",
    placeholder: "T.ex. skott från distans, läsa spelet, kommunikation",
  },
  opportunity: {
    title: "Möjlighet",
    plural: "Möjligheter",
    question: "Vad skulle du kunna bli bättre på – eller använda mer?",
    placeholder: "T.ex. använda skotthotet för att skapa genombrott",
  },
  limitation: {
    title: "Begränsning",
    plural: "Begränsningar",
    question: "Vad hindrar dig just nu?",
    placeholder: "T.ex. fotarbete i sidled i försvaret",
  },
};

export const OUTCOMES: Record<Outcome, { label: string; tone: Tone }> = {
  yes: { label: "Ja", tone: "lime" },
  partly: { label: "Delvis", tone: "sky" },
  no: { label: "Inte riktigt", tone: "neutral" },
};

export const TRAINING_CONTENT: Record<string, string> = {
  defense: "Mycket försvar",
  attack: "Mycket anfall",
  transition: "Omställning",
  game: "Spel",
  physical: "Fysträning",
  other: "Vet inte än",
};

export const NOTE_CATEGORIES = [
  { key: "opp_patterns", label: "Motståndarens spelmönster", hint: "Tendenser och vanor du vill komma ihåg." },
  { key: "opp_defense", label: "Motståndarens försvarsspel", hint: "Hur de försvarar och var ytorna kan finnas." },
  { key: "opp_attack", label: "Motståndarens anfallsspel", hint: "Var anfallen kommer och vem som är farlig." },
  { key: "our_plays", label: "Våra spelstarter", hint: "Spelstarter vi ska använda och vad de ska skapa." },
  { key: "teammate_edges", label: "Medspelares fördelar", hint: "Situationer där en medspelare har särskilda möjligheter." },
  { key: "my_choices", label: "Mina spelval", hint: "Hur du vill agera i olika lägen." },
  { key: "memo", label: "Minnesanteckningar", hint: "Allt annat du vill ha med dig." },
] as const;

export type NoteCategory = (typeof NOTE_CATEGORIES)[number]["key"];

export const NOTE_CATEGORY_KEYS = NOTE_CATEGORIES.map((c) => c.key) as NoteCategory[];

export function noteCategoryLabel(key: string): string {
  return NOTE_CATEGORIES.find((c) => c.key === key)?.label ?? key;
}

/** Vilket långsiktigt område motsvarar en kategori i situationsbanken? */
export function areaForCategory(category: CategoryKey | string): Area {
  if (category === "anfall-samarbete" || category === "forsvar-samarbete") return "collaboration";
  if (category.startsWith("anfall")) return "attack";
  if (category.startsWith("forsvar")) return "defense";
  if (category === "fysiskt") return "physical";
  return "mental";
}

export function areaTone(area: string): Tone {
  switch (area) {
    case "attack":
      return "ember";
    case "defense":
      return "sky";
    case "physical":
      return "amber";
    case "collaboration":
      return "lime";
    default:
      return "neutral";
  }
}
