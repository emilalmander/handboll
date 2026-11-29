// =====================================================================
// Frågemotor – reflekterande följdfrågor
//
// Etapp 1: regelbaserad. Prioritet enligt produktprincipen:
//   1. Förtydligande följdfrågor  2. Fördjupande frågor  3. Exempel/förslag
// Etapp 2: samma gränssnitt kan kopplas till en AI-tjänst via en
// Server Action (API-nyckeln stannar på servern). Se docs/ARKITEKTUR.md.
// =====================================================================

export type Prompt =
  | "focus-what"
  | "focus-how"
  | "focus-why"
  | "identity"
  | "training-reflection"
  | "match-reflection"
  | "focus-end";

export type QuestionContext = {
  prompt: Prompt;
  text: string;
  area?: string | null;
  attackPositions?: string[];
  defensePositions?: string[];
  handedness?: "right" | "left" | null;
};

const VAGUE = /\b(bättre|mer|bra|bli bra|utvecklas|förbättra|jobba på|kunna)\b/i;

function isVague(text: string) {
  const t = text.trim();
  if (t.length === 0) return false;
  const words = t.split(/\s+/).length;
  return words < 8 || (words < 14 && VAGUE.test(t));
}

function mentionsSituation(text: string) {
  return /\b(när|i läget|situation|om försvararen|om motståndaren|efter|innan)\b/i.test(text);
}

/**
 * Returnerar högst tre korta frågor som hjälper spelaren att gå från en
 * allmän tanke till ett konkret beteende. Ger aldrig färdiga svar.
 */
export function followUpQuestions(ctx: QuestionContext): string[] {
  const text = ctx.text.trim();
  if (text.length === 0) return [];
  const out: string[] = [];
  const attack = ctx.area === "attack";
  const defense = ctx.area === "defense";

  switch (ctx.prompt) {
    case "focus-what": {
      if (isVague(text)) out.push("Vad innebär det för dig – konkret?");
      if (!mentionsSituation(text)) out.push("I vilka situationer vill du bli bättre?");
      out.push("Vad vill du göra annorlunda jämfört med idag?");
      if (attack) out.push("Vad behöver du göra innan du får bollen för att skapa bättre förutsättningar?");
      if (defense) out.push("Vad gör du innan motståndaren får bollen?");
      if (ctx.area === "physical") out.push("I vilken spelsituation skulle det göra störst skillnad?");
      if (ctx.area === "mental") out.push("Hur märks det på planen när du lyckas?");
      break;
    }
    case "focus-how": {
      if (!mentionsSituation(text)) out.push("När exakt ska du göra det – vad är signalen?");
      out.push("Hur vet du efteråt att du gjorde det?");
      out.push("Vad gör du om situationen inte uppstår?");
      break;
    }
    case "focus-why": {
      out.push("Vad händer för laget när du lyckas med det här?");
      out.push("Vad behöver du förstå för att kunna välja rätt i stunden?");
      break;
    }
    case "identity": {
      if (isVague(text)) out.push("Kan du ge ett exempel från en match eller träning?");
      out.push("Vad gör en sådan spelare som du inte gör ännu?");
      out.push("Vilken av dina styrkor bär du med dig dit?");
      break;
    }
    case "training-reflection": {
      if (isVague(text)) out.push("Kan du beskriva en situation från träningen?");
      out.push("Vad gjorde att det gick som det gick?");
      out.push("Vad vill du testa nästa gång?");
      break;
    }
    case "match-reflection": {
      if (isVague(text)) out.push("Vilken situation tänker du på?");
      out.push("Vad såg du som fick dig att välja som du gjorde?");
      out.push("Vad tar du med dig till nästa träning?");
      break;
    }
    case "focus-end": {
      out.push("Vad gör du annorlunda idag jämfört med när du började?");
      out.push("Är det här fortfarande en begränsning – eller har det blivit en styrka?");
      break;
    }
  }

  return [...new Set(out)].slice(0, 3);
}
