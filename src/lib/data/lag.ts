import "server-only";
import { getProfile, requireUser } from "@/lib/auth";
import type { Tables } from "@/lib/database.types";
import type { OverviewRow } from "@/lib/lag";

export type Group = Tables<"groups">;
export type Membership = Tables<"group_members">;
export type FeedbackRequest = Tables<"feedback_requests">;

export async function isCoach(): Promise<boolean> {
  const profile = await getProfile();
  return profile?.role === "coach";
}

// =====================================================================
// Tränaren
// =====================================================================
export type GroupSummary = Group & { members: number; openFeedback: number };

/** Tränarens grupper med antal spelare och öppna återkopplingar. */
export async function getCoachGroups(): Promise<GroupSummary[]> {
  const { supabase, userId } = await requireUser();
  const [{ data: groups }, { data: members }, { data: feedback }] = await Promise.all([
    supabase.from("groups").select("*").eq("coach_id", userId).order("created_at"),
    supabase.from("group_members").select("group_id"),
    supabase.from("feedback_requests").select("group_id").is("resolved_at", null),
  ]);
  const tally = (rows: { group_id: string }[] | null, id: string) => (rows ?? []).filter((r) => r.group_id === id).length;
  return (groups ?? []).map((g) => ({ ...g, members: tally(members, g.id), openFeedback: tally(feedback, g.id) }));
}

export async function getCoachGroup(id: string): Promise<Group | null> {
  const { supabase, userId } = await requireUser();
  const { data } = await supabase.from("groups").select("*").eq("id", id).eq("coach_id", userId).maybeSingle();
  return data;
}

/** Det spelarna i gruppen valt att dela (tom lista om man inte är gruppens tränare). */
export async function getGroupOverview(id: string): Promise<OverviewRow[]> {
  const { supabase } = await requireUser();
  const { data } = await supabase.rpc("group_overview", { gid: id });
  return (data ?? []) as unknown as OverviewRow[];
}

export type CoachFeedback = FeedbackRequest & { display_name: string };

/**
 * Gruppens återkoppling: öppna frågor överst på sidan, och klara (med eller
 * utan svar) som historik under varje spelare, senaste först.
 */
export async function getGroupFeedback(
  groupId: string,
  members: OverviewRow[],
): Promise<{ open: CoachFeedback[]; history: Map<string, CoachFeedback[]> }> {
  const { supabase } = await requireUser();
  const { data } = await supabase
    .from("feedback_requests")
    .select("*")
    .eq("group_id", groupId)
    .order("created_at", { ascending: false });
  const names = new Map(members.map((m) => [m.user_id, m.display_name]));
  const rows = (data ?? []).map((f) => ({ ...f, display_name: names.get(f.user_id) ?? "Spelare" }));
  const history = new Map<string, CoachFeedback[]>();
  for (const f of rows.filter((r) => r.resolved_at).sort(byLatest)) {
    history.set(f.user_id, [...(history.get(f.user_id) ?? []), f]);
  }
  return { open: rows.filter((r) => !r.resolved_at).reverse(), history };
}

/** Senast hänt först: svar, annars när den blev klar, annars när frågan ställdes. */
function byLatest(a: FeedbackRequest, b: FeedbackRequest) {
  const at = (f: FeedbackRequest) => f.replied_at ?? f.resolved_at ?? f.created_at;
  return at(a) < at(b) ? 1 : -1;
}

// =====================================================================
// Spelaren
// =====================================================================
export type MyMembership = Membership & {
  group_name: string;
  openFeedback: FeedbackRequest | null;
  /** Klara frågor, senaste först. */
  pastFeedback: FeedbackRequest[];
};

/** Grupperna spelaren är med i, med delningsval och återkoppling (öppen och tidigare). */
export async function getMyMemberships(): Promise<MyMembership[]> {
  const { supabase, userId } = await requireUser();
  const [{ data: memberships }, { data: feedback }] = await Promise.all([
    supabase.from("group_members").select("*, group:groups(name)").eq("user_id", userId).order("joined_at"),
    supabase.from("feedback_requests").select("*").eq("user_id", userId),
  ]);
  const all = feedback ?? [];
  return (memberships ?? []).map(({ group, ...m }) => ({
    ...m,
    group_name: (group as { name: string } | null)?.name ?? "Grupp",
    openFeedback: all.find((f) => f.group_id === m.group_id && !f.resolved_at) ?? null,
    pastFeedback: all.filter((f) => f.group_id === m.group_id && f.resolved_at).sort(byLatest),
  }));
}

/** Tränarens svar de senaste två veckorna – för en påminnelse på Hem. */
export async function getRecentReplies(): Promise<{ id: string; reply: string; replied_at: string }[]> {
  const { supabase, userId } = await requireUser();
  const since = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString();
  const { data } = await supabase
    .from("feedback_requests")
    .select("id, reply, replied_at")
    .eq("user_id", userId)
    .gte("replied_at", since)
    .order("replied_at", { ascending: false });
  return (data ?? []).filter((f): f is { id: string; reply: string; replied_at: string } => Boolean(f.reply && f.replied_at));
}
