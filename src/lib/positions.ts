// Positioner i anfall och försvar. Anfall och försvar är helt oberoende.

export const ATTACK_POSITIONS = [
  { code: "V6", label: "Vänstersex", short: "V6" },
  { code: "H6", label: "Högersex", short: "H6" },
  { code: "V9", label: "Vänsternia", short: "V9" },
  { code: "M9", label: "Mittnia", short: "M9" },
  { code: "H9", label: "Högernia", short: "H9" },
  { code: "LS", label: "Linjespelare", short: "LS" },
  { code: "MV", label: "Målvakt", short: "MV" },
] as const;

export const DEFENSE_POSITIONS = [
  { code: "P1", label: "Position 1", short: "1:a", hint: "Ytterst i försvaret" },
  { code: "P2", label: "Position 2", short: "2:a", hint: "Mellan ytter och mitt" },
  { code: "P3", label: "Position 3", short: "3:a", hint: "Centralt i försvaret" },
  { code: "MV", label: "Målvakt", short: "MV", hint: "I målet" },
] as const;

export type AttackPosition = (typeof ATTACK_POSITIONS)[number]["code"];
export type DefensePosition = (typeof DEFENSE_POSITIONS)[number]["code"];
export type PositionCode = AttackPosition | DefensePosition;
export type Handedness = "right" | "left";

export const ATTACK_CODES = ATTACK_POSITIONS.map((p) => p.code) as AttackPosition[];
export const DEFENSE_CODES = DEFENSE_POSITIONS.map((p) => p.code) as DefensePosition[];

export function attackLabel(code: string | null | undefined): string {
  return ATTACK_POSITIONS.find((p) => p.code === code)?.label ?? "";
}

export function defenseLabel(code: string | null | undefined): string {
  return DEFENSE_POSITIONS.find((p) => p.code === code)?.label ?? "";
}

export function handednessLabel(h: Handedness | null | undefined): string {
  if (h === "left") return "Vänsterhänt";
  if (h === "right") return "Högerhänt";
  return "";
}

/** Exempel: "Högernia (vänsterhänt)" – spelhanden spelar roll för högernia och kanter. */
export function attackRoleLabel(code: string | null | undefined, hand: Handedness | null | undefined): string {
  const label = attackLabel(code);
  if (!label) return "";
  if (hand && (code === "H9" || code === "H6" || code === "V6" || code === "V9")) {
    return `${label} (${handednessLabel(hand).toLowerCase()})`;
  }
  return label;
}

export type PlayerContext = {
  attackPositions: string[];
  defensePositions: string[];
  handedness: Handedness | null;
};
