import "server-only";
import { requireUser } from "@/lib/auth";
import type { Tables } from "@/lib/database.types";
import { todayISO, weekStartISO } from "@/lib/dates";

export type WeekPlan = Tables<"weekly_plans"> & { items: Tables<"weekly_plan_items">[] };
export type TrainingSession = Tables<"training_sessions">;
export type Match = Tables<"matches">;
export type MatchNote = Tables<"match_notes">;
export type MatchReflection = Tables<"match_reflections">;
export type CustomSituation = Tables<"custom_situations">;

// ------------------------------------------------------------------ Veckor
export async function getWeekPlan(weekStart: string = weekStartISO()): Promise<WeekPlan | null> {
  const { supabase, userId } = await requireUser();
  const { data } = await supabase
    .from("weekly_plans")
    .select("*, items:weekly_plan_items(*)")
    .eq("user_id", userId)
    .eq("week_start", weekStart)
    .maybeSingle();
  if (!data) return null;
  return { ...data, items: [...(data.items ?? [])].sort((a, b) => a.position - b.position) };
}

export async function getRecentWeekPlans(limit = 12): Promise<WeekPlan[]> {
  const { supabase, userId } = await requireUser();
  const { data } = await supabase
    .from("weekly_plans")
    .select("*, items:weekly_plan_items(*)")
    .eq("user_id", userId)
    .order("week_start", { ascending: false })
    .limit(limit);
  return (data ?? []).map((p) => ({ ...p, items: [...(p.items ?? [])].sort((a, b) => a.position - b.position) }));
}

// ------------------------------------------------------------------ Träningar
export async function getRecentSessions(limit = 10): Promise<TrainingSession[]> {
  const { supabase, userId } = await requireUser();
  const { data } = await supabase
    .from("training_sessions")
    .select("*")
    .eq("user_id", userId)
    .order("session_date", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(limit);
  return data ?? [];
}

export async function getSessionsBetween(from: string, to: string): Promise<TrainingSession[]> {
  const { supabase, userId } = await requireUser();
  const { data } = await supabase
    .from("training_sessions")
    .select("*")
    .eq("user_id", userId)
    .gte("session_date", from)
    .lte("session_date", to)
    .order("session_date");
  return data ?? [];
}

export async function getSessionsForFocus(focusId: string): Promise<TrainingSession[]> {
  const { supabase, userId } = await requireUser();
  const { data } = await supabase
    .from("training_sessions")
    .select("*")
    .eq("user_id", userId)
    .eq("focus_area_id", focusId)
    .order("session_date", { ascending: false });
  return data ?? [];
}

export async function getTrainingSession(id: string): Promise<TrainingSession | null> {
  const { supabase, userId } = await requireUser();
  const { data } = await supabase.from("training_sessions").select("*").eq("user_id", userId).eq("id", id).maybeSingle();
  return data;
}

/** Dagens träning som ännu inte har fått någon efterreflektion. */
export async function getOpenSessionToday(): Promise<TrainingSession | null> {
  const { supabase, userId } = await requireUser();
  const { data } = await supabase
    .from("training_sessions")
    .select("*")
    .eq("user_id", userId)
    .eq("session_date", todayISO())
    .is("outcome", null)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  return data;
}

// ------------------------------------------------------------------ Matcher
export async function getMatches(): Promise<(Match & { has_reflection: boolean; note_count: number })[]> {
  const { supabase, userId } = await requireUser();
  const { data } = await supabase
    .from("matches")
    .select("*, match_reflections(match_id), match_notes(count)")
    .eq("user_id", userId)
    .order("match_date", { ascending: false });
  return (data ?? []).map(({ match_reflections, match_notes, ...m }) => ({
    ...m,
    has_reflection: Array.isArray(match_reflections) ? match_reflections.length > 0 : Boolean(match_reflections),
    note_count: (match_notes as unknown as { count: number }[])?.[0]?.count ?? 0,
  }));
}

export async function getMatch(id: string) {
  const { supabase, userId } = await requireUser();
  const [{ data: match }, { data: notes }, { data: reflection }] = await Promise.all([
    supabase.from("matches").select("*").eq("user_id", userId).eq("id", id).maybeSingle(),
    supabase
      .from("match_notes")
      .select("*")
      .eq("user_id", userId)
      .eq("match_id", id)
      .order("position")
      .order("created_at"),
    supabase.from("match_reflections").select("*").eq("user_id", userId).eq("match_id", id).maybeSingle(),
  ]);
  if (!match) return null;
  return { match, notes: notes ?? [], reflection };
}

export async function getNextMatch(): Promise<Match | null> {
  const { supabase, userId } = await requireUser();
  const { data } = await supabase
    .from("matches")
    .select("*")
    .eq("user_id", userId)
    .gte("match_date", todayISO())
    .order("match_date")
    .limit(1)
    .maybeSingle();
  return data;
}

/** Senaste spelade match utan reflektion (inom en vecka) – för en frivillig påminnelse. */
export async function getRecentUnreflectedMatch(): Promise<Match | null> {
  const { supabase, userId } = await requireUser();
  const today = todayISO();
  const { data } = await supabase
    .from("matches")
    .select("*, match_reflections(match_id)")
    .eq("user_id", userId)
    .lt("match_date", today)
    .order("match_date", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (!data) return null;
  const { match_reflections, ...match } = data;
  const reflected = Array.isArray(match_reflections) ? match_reflections.length > 0 : Boolean(match_reflections);
  return reflected ? null : match;
}

// ------------------------------------------------------------------ Egna situationer
export async function getCustomSituations(): Promise<CustomSituation[]> {
  const { supabase, userId } = await requireUser();
  const { data } = await supabase
    .from("custom_situations")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });
  return data ?? [];
}

export async function getCustomSituation(id: string): Promise<CustomSituation | null> {
  const { supabase, userId } = await requireUser();
  const { data } = await supabase.from("custom_situations").select("*").eq("user_id", userId).eq("id", id).maybeSingle();
  return data;
}

// ------------------------------------------------------------------ Påminnelser
export async function getDismissals(): Promise<Map<string, string>> {
  const { supabase, userId } = await requireUser();
  const { data } = await supabase.from("nudge_dismissals").select("nudge_key, dismissed_at").eq("user_id", userId);
  return new Map((data ?? []).map((d) => [d.nudge_key, d.dismissed_at]));
}
