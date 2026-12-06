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

export type OpenFeedback = FeedbackRequest & { display_name: string };

export async function getOpenFeedback(groupId: string, members: OverviewRow[]): Promise<OpenFeedback[]> {
  const { supabase } = await requireUser();
  const { data } = await supabase
    .from("feedback_requests")
    .select("*")
    .eq("group_id", groupId)
    .is("resolved_at", null)
    .order("created_at");
  const names = new Map(members.map((m) => [m.user_id, m.display_name]));
  return (data ?? []).map((f) => ({ ...f, display_name: names.get(f.user_id) ?? "Spelare" }));
}

// =====================================================================
// Spelaren
// =====================================================================
export type MyMembership = Membership & { group_name: string; openFeedback: FeedbackRequest | null };

/** Grupperna spelaren är med i, med delningsval och ev. öppen begäran om återkoppling. */
export async function getMyMemberships(): Promise<MyMembership[]> {
  const { supabase, userId } = await requireUser();
  const [{ data: memberships }, { data: feedback }] = await Promise.all([
    supabase.from("group_members").select("*, group:groups(name)").eq("user_id", userId).order("joined_at"),
    supabase.from("feedback_requests").select("*").eq("user_id", userId).is("resolved_at", null),
  ]);
  return (memberships ?? []).map(({ group, ...m }) => ({
    ...m,
    group_name: (group as { name: string } | null)?.name ?? "Grupp",
    openFeedback: (feedback ?? []).find((f) => f.group_id === m.group_id) ?? null,
  }));
}
