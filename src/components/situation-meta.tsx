import { getCategory, sideOf, SIDE_LABELS, type Situation } from "@/content/situationer";
import { attackLabel, defenseLabel, handednessLabel } from "@/lib/positions";
import { Badge } from "./ui";

export function situationPositionText(s: Situation): string {
  const side = sideOf(s);
  if (side === "general") return "Alla positioner";
  const parts =
    s.positions && s.positions.length > 0
      ? s.positions.map((p) => (side === "attack" ? attackLabel(p) : defenseLabel(p)) || p)
      : [side === "attack" ? "Alla utespelare" : "Alla"];
  const text = parts.join(", ");
  return s.hand ? `${text} · ${handednessLabel(s.hand).toLowerCase()}` : text;
}

export function SituationBadges({ situation }: { situation: Situation }) {
  const side = sideOf(situation);
  const tone = side === "attack" ? "ember" : side === "defense" ? "sky" : "lime";
  return (
    <div className="flex flex-wrap gap-1.5">
      <Badge tone={tone}>{side === "general" ? getCategory(situation.category)?.label : SIDE_LABELS[side]}</Badge>
      {side !== "general" && <Badge>{getCategory(situation.category)?.label}</Badge>}
      {situation.hand && <Badge tone="amber">{handednessLabel(situation.hand)}</Badge>}
    </div>
  );
}
