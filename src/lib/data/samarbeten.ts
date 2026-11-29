import "server-only";
import { requireUser } from "@/lib/auth";
import type { Tables } from "@/lib/database.types";
import { STATUS_ORDER, type PlayStatus } from "@/lib/samarbeten";

export type Teammate = Tables<"teammates">;
export type TeammatePlay = Tables<"teammate_plays">;
export type PlayTry = Tables<"play_tries">;
export type PlayWithTries = TeammatePlay & { tries: PlayTry[] };
export type TeammateWithPlays = Teammate & { plays: PlayWithTries[] };

const SELECT = "*, plays:teammate_plays(*, tries:play_tries(*))";

function sortPlays(plays: PlayWithTries[]): PlayWithTries[] {
  return [...plays]
    .map((p) => ({
      ...p,
      tries: [...p.tries].sort(
        (a, b) => b.tried_on.localeCompare(a.tried_on) || b.created_at.localeCompare(a.created_at),
      ),
    }))
    .sort(
      (a, b) =>
        STATUS_ORDER.indexOf(a.status as PlayStatus) - STATUS_ORDER.indexOf(b.status as PlayStatus) ||
        a.name.localeCompare(b.name, "sv"),
    );
}

/** Alla medspelare med samarbeten och försök, sorterade på tröjnummer. */
export async function getTeammates(): Promise<TeammateWithPlays[]> {
  const { supabase, userId } = await requireUser();
  const { data } = await supabase
    .from("teammates")
    .select(SELECT)
    .eq("user_id", userId)
    .order("shirt_number", { ascending: true, nullsFirst: false })
    .order("name", { ascending: true });
  return (data ?? []).map((t) => ({ ...t, plays: sortPlays(t.plays as PlayWithTries[]) }));
}

export async function getTeammate(id: string): Promise<TeammateWithPlays | null> {
  const { supabase, userId } = await requireUser();
  const { data } = await supabase.from("teammates").select(SELECT).eq("user_id", userId).eq("id", id).maybeSingle();
  if (!data) return null;
  return { ...data, plays: sortPlays(data.plays as PlayWithTries[]) };
}

export type PlayOption = {
  id: string;
  name: string;
  note: string | null;
  status: PlayStatus;
  teammate: Pick<Teammate, "id" | "shirt_number" | "name" | "position" | "handedness" | "role">;
};

/** Samarbeten som är aktuella (testas eller funkar) – för träning och match. */
export async function getActivePlays(): Promise<PlayOption[]> {
  const teammates = await getTeammates();
  return teammates.flatMap((t) =>
    t.plays
      .filter((p) => p.status !== "dropped")
      .map((p) => ({
        id: p.id,
        name: p.name,
        note: p.note,
        status: p.status as PlayStatus,
        teammate: {
          id: t.id,
          shirt_number: t.shirt_number,
          name: t.name,
          position: t.position,
          handedness: t.handedness,
          role: t.role,
        },
      })),
  );
}

export async function getPlay(id: string): Promise<(TeammatePlay & { teammate: Teammate | null }) | null> {
  const { supabase, userId } = await requireUser();
  const { data } = await supabase
    .from("teammate_plays")
    .select("*, teammate:teammates(*)")
    .eq("user_id", userId)
    .eq("id", id)
    .maybeSingle();
  return data as (TeammatePlay & { teammate: Teammate | null }) | null;
}
