import { addDays, daysBetween, todayISO } from "./dates";

// =====================================================================
// Varsamma påminnelser. Princip: sparsamt, stödjande och avfärdbart.
// Högst en påminnelse visas åt gången, och en avfärdad påminnelse
// kommer inte tillbaka på flera veckor.
// =====================================================================

export type NudgeKind = "coach-reply" | "focus-not-working" | "review-due" | "talk-to-coach";

export type Nudge = {
  key: string;
  kind: NudgeKind;
  title: string;
  text: string;
  questions?: string[];
  href?: string;
  cta?: string;
  /** Texten på knappen som stänger påminnelsen (standard "Inte nu"). */
  dismissLabel?: string;
};

type SessionLike = { session_date: string; outcome: string | null; focus_area_id: string | null; focus_title: string };
type FocusLike = { id: string; title: string; level: string; started_on: string; review_on: string | null };
type ReplyLike = { id: string; reply: string; replied_at: string };

const SNOOZE_DAYS = 21;

function isSnoozed(key: string, dismissals: Map<string, string>, today: string) {
  const at = dismissals.get(key);
  if (!at) return false;
  return daysBetween(at.slice(0, 10), today) < SNOOZE_DAYS;
}

export function computeNudges(input: {
  sessions: SessionLike[];
  main: FocusLike | null;
  complements: FocusLike[];
  dismissals: Map<string, string>;
  /** Tränarens svar på återkoppling (de senaste två veckorna). */
  replies?: ReplyLike[];
  today?: string;
}): Nudge[] {
  const today = input.today ?? todayISO();
  const nudges: Nudge[] = [];

  // 0. Tränaren har svarat – viktigast, därför först. Bara det senaste svaret
  // (alla syns under Mina lag), och det försvinner när spelaren tryckt "Läst".
  const latest = [...(input.replies ?? [])].sort((a, b) => (a.replied_at < b.replied_at ? 1 : -1))[0];
  if (latest && daysBetween(latest.replied_at.slice(0, 10), today) <= 14) {
    const r = latest;
    nudges.push({
      key: `reply:${r.id}`,
      kind: "coach-reply",
      title: "Tränaren har svarat",
      text: `”${r.reply.length > 160 ? `${r.reply.slice(0, 157).trimEnd()}…` : r.reply}”`,
      href: "/profil/lag",
      cta: "Se svaret",
      dismissLabel: "Läst",
    });
  }

  // 1. Fokus som upprepade gånger inte gått att arbeta med.
  const recent = input.sessions
    .filter((s) => s.outcome && s.session_date >= addDays(today, -28))
    .sort((a, b) => (a.session_date < b.session_date ? 1 : -1))
    .slice(0, 4);
  const misses = recent.filter((s) => s.outcome === "no").length;
  if (recent.length >= 3 && misses >= 3) {
    nudges.push({
      key: "focus-not-working",
      kind: "focus-not-working",
      title: "Har du fått möjlighet att arbeta med ditt fokus?",
      text: "De senaste träningarna har det inte riktigt gått. Det är helt normalt – och värt att fundera lite på.",
      questions: [
        "Har du valt ett fokus som är för situationsbundet?",
        "Finns det andra situationer där du kan utveckla samma förmåga?",
        "Kan du hitta ett kompletterande fokus?",
        "Behöver du prata med tränaren om hur du kan få möjlighet att utveckla detta?",
      ],
      href: "/plan",
      cta: "Titta på min plan",
    });
  }

  // 2. Fokus som spelaren själv ville utvärdera.
  for (const focus of [input.main, ...input.complements]) {
    if (focus?.review_on && focus.review_on <= today) {
      nudges.push({
        key: `review:${focus.id}`,
        kind: "review-due",
        title: `Dags att utvärdera ”${focus.title}”?`,
        text: "Du ville stämma av ditt fokus ungefär nu. Hur har det gått?",
        questions: ["Vad gör du annorlunda idag?", "Är fokuset fortfarande rätt – eller är det dags för nästa steg?"],
        href: `/plan/fokus/${focus.id}`,
        cta: "Utvärdera",
      });
    }
  }

  // 3. Påminnelse om att prata med tränaren om huvudfokus.
  if (input.main && daysBetween(input.main.started_on, today) >= 42) {
    nudges.push({
      key: `coach:${input.main.id}`,
      kind: "talk-to-coach",
      title: "Ett bra läge att prata med din tränare",
      text: `Du har arbetat med ”${input.main.title}” i över sex veckor. Kanske är det dags att be om återkoppling – eller diskutera nästa fokus?`,
      questions: ["Vad vill du fråga din tränare om?", "Är fokuset fortfarande relevant?"],
      href: `/plan/fokus/${input.main.id}`,
      cta: "Se mitt fokus",
    });
  }

  return nudges.filter((n) => !isSnoozed(n.key, input.dismissals, today));
}
