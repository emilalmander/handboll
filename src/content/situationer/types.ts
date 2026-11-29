import type { Handedness, PositionCode } from "@/lib/positions";

export type Side = "attack" | "defense" | "general";

export type CategoryKey =
  // Anfall
  | "anfall-med-boll"
  | "anfall-utan-boll"
  | "anfall-samarbete"
  | "anfall-spelstarter"
  | "anfall-andrafas"
  // Försvar
  | "forsvar-position-1"
  | "forsvar-position-2"
  | "forsvar-position-3"
  | "forsvar-malvakt"
  | "forsvar-samarbete"
  | "forsvar-mot-anfallsspel"
  | "forsvar-hemjobb"
  // Alltid tillgängligt
  | "mentalt"
  | "beteende"
  | "fysiskt";

export type Category = {
  key: CategoryKey;
  side: Side;
  label: string;
  description: string;
  /** Kategorin visas bara för spelare med någon av dessa positioner (tomt = alla). */
  positions?: PositionCode[];
};

export type Situation = {
  /** Stabil identifierare – ändra inte för befintliga situationer, den sparas i spelarnas data. */
  slug: string;
  title: string;
  category: CategoryKey;
  /** Positioner situationen gäller. Utelämna för att gälla alla positioner på den sidan. */
  positions?: PositionCode[];
  /** Om situationen gäller en viss spelhand. */
  hand?: Handedness;
  description: string;
  questions: string[];
  /** Möjliga handlingar – inspiration, aldrig facit. */
  examples: string[];
};
