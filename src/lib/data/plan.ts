import "server-only";
import { requireUser } from "@/lib/auth";
import type { Tables } from "@/lib/database.types";

export type FocusArea = Tables<"focus_areas">;
export type Trait = Tables<"player_traits">;
export type Identity = Tables<"player_identity">;
export type IdentitySnapshot = Tables<"identity_snapshots">;

export async function getIdentity(): Promise<Identity | null> {
  const { supabase, userId } = await requireUser();
  const { data } = await supabase.from("player_identity").select("*").eq("user_id", userId).maybeSingle();
  return data;
}

export async function getTraits(): Promise<Trait[]> {
  const { supabase, userId } = await requireUser();
  const { data } = await supabase
    .from("player_traits")
    .select("*")
    .eq("user_id", userId)
    .is("archived_at", null)
    .order("created_at");
  return data ?? [];
}

/** Senast borttagna styrkor/möjligheter/begränsningar – kan läggas tillbaka. */
export async function getRemovedTraits(limit = 12): Promise<Trait[]> {
  const { supabase, userId } = await requireUser();
  const { data } = await supabase
    .from("player_traits")
    .select("*")
    .eq("user_id", userId)
    .not("archived_at", "is", null)
    .order("archived_at", { ascending: false })
    .limit(limit);
  return data ?? [];
}

export async function getActiveFocus(): Promise<{ main: FocusArea | null; complements: FocusArea[] }> {
  const { supabase, userId } = await requireUser();
  const { data } = await supabase
    .from("focus_areas")
    .select("*")
    .eq("user_id", userId)
    .is("ended_at", null)
    .order("created_at");
  const rows = data ?? [];
  return {
    main: rows.find((f) => f.level === "main") ?? null,
    complements: rows.filter((f) => f.level === "complement"),
  };
}

export async function getFocus(id: string): Promise<FocusArea | null> {
  const { supabase, userId } = await requireUser();
  const { data } = await supabase.from("focus_areas").select("*").eq("user_id", userId).eq("id", id).maybeSingle();
  return data;
}

export async function getEndedFocus(limit = 20): Promise<FocusArea[]> {
  const { supabase, userId } = await requireUser();
  const { data } = await supabase
    .from("focus_areas")
    .select("*")
    .eq("user_id", userId)
    .not("ended_at", "is", null)
    .order("ended_at", { ascending: false })
    .limit(limit);
  return data ?? [];
}

export async function getIdentitySnapshots(): Promise<IdentitySnapshot[]> {
  const { supabase, userId } = await requireUser();
  const { data } = await supabase
    .from("identity_snapshots")
    .select("*")
    .eq("user_id", userId)
    .order("captured_at", { ascending: false });
  return data ?? [];
}

export const IDENTITY_QUESTIONS = [
  {
    key: "player_type",
    short: "Spelaren jag vill vara",
    question: "Vilken typ av handbollsspelare vill du vara?",
    hint: "Tänk på hur du vill spela – inte bara vad du vill uppnå.",
    placeholder: "Jag vill vara en spelare som…",
  },
  {
    key: "team_contribution",
    short: "Det jag bidrar med",
    question: "Vad vill du bidra med till ditt lag?",
    hint: "På planen, i omklädningsrummet eller på träningen.",
    placeholder: "Jag vill bidra med…",
  },
  {
    key: "signature",
    short: "Mitt spel",
    question: "Vad kännetecknar ditt spel?",
    hint: "Vad skulle någon som sett dig spela säga?",
    placeholder: "Mitt spel kännetecknas av…",
  },
  {
    key: "teammate_perception",
    short: "Så vill jag uppfattas",
    question: "Hur vill du uppfattas av dina medspelare?",
    hint: "Vilka ord skulle du vilja att de använde om dig?",
    placeholder: "Jag vill att mina medspelare ser mig som…",
  },
] as const;

export type IdentityKey = (typeof IDENTITY_QUESTIONS)[number]["key"];

export function identityProgress(identity: Identity | null): number {
  if (!identity) return 0;
  return IDENTITY_QUESTIONS.filter((q) => (identity[q.key] ?? "").trim().length > 0).length;
}
