import { anfall } from "./anfall";
import { forsvar } from "./forsvar";
import { generellt } from "./generellt";
import type { Category, CategoryKey, Side, Situation } from "./types";
import type { PlayerContext } from "@/lib/positions";

export type { Category, CategoryKey, Side, Situation } from "./types";

// =====================================================================
// SITUATIONSBANKEN
//
// Så här kompletterar du banken:
// 1. Lägg till en ny situation i anfall.ts, forsvar.ts eller generellt.ts.
// 2. Ge den en unik `slug` (små bokstäver och bindestreck). Ändra aldrig
//    slug på en befintlig situation – den kan vara sparad hos spelare.
// 3. Ange `positions` om den bara gäller vissa positioner och `hand` om
//    spelhanden spelar roll.
// Testerna (npm test) kontrollerar att slugs är unika och att alla fält finns.
// =====================================================================

export const CATEGORIES: Category[] = [
  { key: "anfall-med-boll", side: "attack", label: "Med boll", description: "Beslut och handlingar när du har bollen." },
  { key: "anfall-utan-boll", side: "attack", label: "Utan boll", description: "Det du gör innan och efter att du har bollen." },
  { key: "anfall-samarbete", side: "attack", label: "Samarbete", description: "Spel tillsammans med en eller flera medspelare." },
  { key: "anfall-spelstarter", side: "attack", label: "Spelstarter och kombinationer", description: "Förstå och läsa lagets spelstarter." },
  { key: "anfall-andrafas", side: "attack", label: "Andrafas och omställning", description: "Eget lags kontring, andra våg och snabba starter." },
  { key: "forsvar-position-1", side: "defense", label: "Position 1", description: "Ytterst i försvaret.", positions: ["P1"] },
  { key: "forsvar-position-2", side: "defense", label: "Position 2", description: "Mellan ytter och mitt.", positions: ["P2"] },
  { key: "forsvar-position-3", side: "defense", label: "Position 3", description: "Centralt i försvaret.", positions: ["P3"] },
  { key: "forsvar-malvakt", side: "defense", label: "Målvaktsspel", description: "Placering, läsning och mental återhämtning.", positions: ["MV"] },
  { key: "forsvar-samarbete", side: "defense", label: "Samarbete och kommunikation", description: "Försvaret som en enhet." },
  { key: "forsvar-mot-anfallsspel", side: "defense", label: "Försvar mot olika anfallsspel", description: "Rundgång, två linjespelare, skyttar och undertal." },
  { key: "forsvar-hemjobb", side: "defense", label: "Hemjobb", description: "Försvar av motståndarens andrafas." },
  { key: "mentalt", side: "general", label: "Mentalt", description: "Fokus, mod och återhämtning efter misstag." },
  { key: "beteende", side: "general", label: "Beteende och inställning", description: "Initiativ, kommunikation och kvalitet." },
  { key: "fysiskt", side: "general", label: "Fysiskt", description: "Längre perspektiv – minst en månad." },
];

export const SIDE_LABELS: Record<Side, string> = {
  attack: "Anfall",
  defense: "Försvar",
  general: "Mentalt, beteende och fysiskt",
};

export const SITUATIONS: Situation[] = [...anfall, ...forsvar, ...generellt];

const bySlug = new Map(SITUATIONS.map((s) => [s.slug, s]));
const categoryByKey = new Map(CATEGORIES.map((c) => [c.key, c]));

export function getSituation(slug: string | null | undefined): Situation | undefined {
  if (!slug) return undefined;
  return bySlug.get(slug);
}

/**
 * En diskret färg per kategori så att listan inte blir en vägg av grå rutor.
 * Kategorier som ligger bredvid varandra får olika nyanser.
 */
const CATEGORY_COLORS = ["#5cc8ff", "#c6f432", "#ffb547", "#b794ff", "#2dd4bf", "#ff8a5c", "#f472b6", "#7aa2ff"];

export function categoryColor(key: string | null | undefined): string | undefined {
  const i = CATEGORIES.findIndex((c) => c.key === key);
  return i === -1 ? undefined : CATEGORY_COLORS[i % CATEGORY_COLORS.length];
}

export function getCategory(key: string | null | undefined): Category | undefined {
  if (!key) return undefined;
  return categoryByKey.get(key as CategoryKey);
}

export function sideOf(situation: Situation): Side {
  return getCategory(situation.category)?.side ?? "general";
}

/** Gäller situationen för spelarens positioner och spelhand? */
export function isRelevantFor(situation: Situation, player: PlayerContext): boolean {
  const side = sideOf(situation);
  if (side === "general") return true;
  const myPositions = side === "attack" ? player.attackPositions : player.defensePositions;
  if (situation.positions && situation.positions.length > 0) {
    if (!situation.positions.some((p) => myPositions.includes(p))) return false;
  } else if (myPositions.length === 0) {
    return false;
  } else if (myPositions.length === 1 && myPositions[0] === "MV") {
    // Situationer utan positionsangivelse gäller utespelare.
    return false;
  }
  if (situation.hand && player.handedness && situation.hand !== player.handedness) return false;
  return true;
}

/** Om spelaren har angett någon position på den sidan (allmänna situationer gäller alla). */
export function hasPositionsFor(side: Side, player: PlayerContext): boolean {
  if (side === "general") return true;
  return (side === "attack" ? player.attackPositions : player.defensePositions).length > 0;
}

export function situationsFor(player: PlayerContext): Situation[] {
  return SITUATIONS.filter((s) => isRelevantFor(s, player));
}

export function categoriesForSide(side: Side): Category[] {
  return CATEGORIES.filter((c) => c.side === side);
}

/** Enkel deterministisk "slump" så att inspirationen varierar per dag men inte vid varje omladdning. */
export function pickInspiration(pool: Situation[], seed: string, count = 3): Situation[] {
  if (pool.length <= count) return pool;
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const copy = [...pool];
  const result: Situation[] = [];
  for (let i = 0; i < count && copy.length > 0; i++) {
    h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0;
    const idx = h % copy.length;
    result.push(copy.splice(idx, 1)[0]);
  }
  return result;
}

export function searchSituations(pool: Situation[], query: string): Situation[] {
  const q = query.trim().toLowerCase();
  if (!q) return pool;
  return pool.filter(
    (s) =>
      s.title.toLowerCase().includes(q) ||
      s.description.toLowerCase().includes(q) ||
      s.examples.some((e) => e.toLowerCase().includes(q)),
  );
}
