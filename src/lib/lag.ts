/** Lag och tränare – rena hjälpfunktioner (används både på server och i webbläsaren). */
import { relativeDay, todayISO } from "@/lib/dates";

/** Tecken i inbjudningskoder: inga lättförväxlade (0/O, 1/I/L). Samma som i databasen. */
export const INVITE_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
export const INVITE_LENGTH = 8;

export function newInviteCode(random: (n: number) => Uint8Array = (n) => crypto.getRandomValues(new Uint8Array(n))): string {
  const bytes = random(INVITE_LENGTH);
  let code = "";
  for (const b of bytes) code += INVITE_ALPHABET[b % INVITE_ALPHABET.length];
  return code;
}

/** "TEST2345" → "TEST-2345" (lättare att läsa upp och skriva av). */
export function formatInviteCode(code: string): string {
  const clean = normalizeInviteCode(code);
  return clean.length === INVITE_LENGTH ? `${clean.slice(0, 4)}-${clean.slice(4)}` : clean;
}

/** Tar bort mellanslag och bindestreck och gör om till versaler. */
export function normalizeInviteCode(code: string): string {
  return code.replace(/[^A-Za-z0-9]/g, "").toUpperCase();
}

export type SharedFocus = {
  main: { title: string; area: string; started_on?: string } | null;
  complements: { title: string; area: string }[];
};

export type SharedTeammate = {
  shirt_number: number | null;
  name: string | null;
  position: string | null;
  role: string | null;
  plays: { name: string; status: "works" | "testing" }[];
};

export type OverviewRow = {
  user_id: string;
  display_name: string;
  joined_at: string;
  share_activity: boolean;
  share_focus: boolean;
  share_plays: boolean;
  trainings_this_week: number | null;
  matches_this_week: number | null;
  last_active: string | null;
  has_week_plan: boolean | null;
  focus: SharedFocus | null;
  plays: SharedTeammate[] | null;
};

const count = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** "2 träningar · 1 match den här veckan" eller "Inget den här veckan · senast i tisdags". */
export function activityText(row: Pick<OverviewRow, "share_activity" | "trainings_this_week" | "matches_this_week" | "last_active">, today: string = todayISO()): string {
  if (!row.share_activity) return "Delar inte aktivitet";
  const t = row.trainings_this_week ?? 0;
  const m = row.matches_this_week ?? 0;
  if (t + m > 0) {
    const parts = [t > 0 && count(t, "träning", "träningar"), m > 0 && count(m, "match", "matcher")].filter(Boolean);
    return `${parts.join(" · ")} den här veckan`;
  }
  if (!row.last_active) return "Inget registrerat än";
  return `Inget den här veckan · senast ${relativeDay(row.last_active, today).toLowerCase()}`;
}

/** Är spelaren aktiv den här veckan? null = delar inte. */
export function isActiveThisWeek(row: Pick<OverviewRow, "share_activity" | "trainings_this_week" | "matches_this_week">): boolean | null {
  if (!row.share_activity) return null;
  return (row.trainings_this_week ?? 0) + (row.matches_this_week ?? 0) > 0;
}

/** Vad spelaren delar, i klartext. */
export const SHARE_OPTIONS = [
  {
    key: "share_activity",
    label: "Aktivitet",
    text: "Hur många träningar och matcher du loggat den här veckan och när du senast var aktiv.",
  },
  {
    key: "share_focus",
    label: "Mitt fokus",
    text: "Rubriken på ditt huvudfokus och dina kompletterande fokus.",
  },
  {
    key: "share_plays",
    label: "Samarbeten",
    text: "Samarbeten som funkar och som du testar – med vilka medspelare.",
  },
] as const;

export type ShareKey = (typeof SHARE_OPTIONS)[number]["key"];

/** Det som aldrig delas, oavsett val. */
export const NEVER_SHARED =
  "Reflektioner, anteckningar, utvärderingar, din spelidentitet, styrkor och begränsningar delas aldrig.";
