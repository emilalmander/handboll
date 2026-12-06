"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getSituation } from "@/content/situationer";
import { requireUser } from "@/lib/auth";
import { todayISO, weekStartISO } from "@/lib/dates";
import { NOTE_CATEGORY_KEYS } from "@/lib/labels";
import { OUTCOME_FROM_TRAINING } from "@/lib/samarbeten";
import {
  dbErrorMessage,
  fieldErrors,
  formObject,
  isoDate,
  optionalText,
  optionalUuid,
  requiredText,
  slug,
  type ActionState,
} from "@/lib/validation";

// =====================================================================
// Veckans fokus
// =====================================================================
const weekItemSchema = z.object({
  focus_area_id: optionalUuid,
  situation_slug: slug,
  custom_situation_id: optionalUuid,
  title: requiredText(160),
  how: optionalText(2000),
});

const weekSchema = z.object({
  week_start: isoDate,
  intention: optionalText(2000),
  look_back: optionalText(2000),
  items: z.array(weekItemSchema).max(6, "Välj högst sex fokus för veckan."),
});

export async function saveWeekPlan(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase, userId } = await requireUser();
  let payload: unknown;
  try {
    payload = JSON.parse(String(formData.get("payload") ?? "{}"));
  } catch {
    return { error: "Något gick fel. Försök igen." };
  }
  const parsed = weekSchema.safeParse(payload);
  if (!parsed.success) return { error: Object.values(fieldErrors(parsed.error))[0] ?? "Kontrollera planen." };
  const { items, ...plan } = parsed.data;
  if (plan.week_start !== weekStartISO(plan.week_start)) return { error: "Ogiltig vecka." };

  const { data: saved, error } = await supabase
    .from("weekly_plans")
    .upsert({ ...plan, user_id: userId }, { onConflict: "user_id,week_start" })
    .select("id")
    .single();
  if (error || !saved) return { error: dbErrorMessage(error) };

  const { error: delError } = await supabase
    .from("weekly_plan_items")
    .delete()
    .eq("plan_id", saved.id)
    .eq("user_id", userId);
  if (delError) return { error: dbErrorMessage(delError) };

  if (items.length > 0) {
    const { error: insError } = await supabase
      .from("weekly_plan_items")
      .insert(items.map((item, position) => ({ ...item, position, plan_id: saved.id, user_id: userId })));
    if (insError) return { error: dbErrorMessage(insError) };
  }

  revalidatePath("/", "layout");
  redirect("/hem?vecka=sparad");
}

/** Lägger till en situation i den här veckans plan (skapar planen om den saknas). */
export async function addSituationToWeek(formData: FormData) {
  const { supabase, userId } = await requireUser();
  const parsed = z
    .object({ situation_slug: slug, custom_situation_id: optionalUuid, title: requiredText(160), how: optionalText(2000) })
    .safeParse({ ...formObject(formData), how: formData.get("how") ?? formData.get("intention") ?? "" });
  if (!parsed.success) redirect("/vecka");

  const week_start = weekStartISO();
  const { data: plan } = await supabase
    .from("weekly_plans")
    .upsert({ user_id: userId, week_start }, { onConflict: "user_id,week_start", ignoreDuplicates: false })
    .select("id, items:weekly_plan_items(id)")
    .single();
  if (plan) {
    await supabase.from("weekly_plan_items").insert({
      ...parsed.data,
      plan_id: plan.id,
      user_id: userId,
      position: plan.items?.length ?? 0,
    });
  }
  revalidatePath("/", "layout");
  redirect("/vecka?tillagd=1");
}

// =====================================================================
// Träning
// =====================================================================
const startTrainingSchema = z.object({
  content_tags: z.array(z.enum(["attack", "defense", "transition", "physical", "game", "other"])).max(6),
  focus_area_id: optionalUuid,
  situation_slug: slug,
  custom_situation_id: optionalUuid,
  teammate_play_id: optionalUuid,
  focus_title: requiredText(160, "Välj eller skriv ett fokus."),
  intention: optionalText(2000),
});

export async function startTraining(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase, userId } = await requireUser();
  const raw = { ...formObject(formData), content_tags: formData.getAll("content_tags") };
  const parsed = startTrainingSchema.safeParse(raw);
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error), error: "Välj ett fokus för träningen." };

  const data = parsed.data;
  if (data.situation_slug && !getSituation(data.situation_slug)) data.situation_slug = null;

  const { data: created, error } = await supabase
    .from("training_sessions")
    .insert({ ...data, user_id: userId, session_date: todayISO() })
    .select("id")
    .single();
  if (error || !created) return { error: dbErrorMessage(error) };
  revalidatePath("/", "layout");
  redirect(`/traning/${created.id}`);
}

/** Snabbstart från en situation eller ett fokusområde (utan mellansteg). */
export async function quickStartTraining(formData: FormData) {
  const { supabase, userId } = await requireUser();
  const parsed = startTrainingSchema
    .omit({ content_tags: true })
    .safeParse(formObject(formData));
  if (!parsed.success) redirect("/traning");
  const { data: created } = await supabase
    .from("training_sessions")
    .insert({ ...parsed.data, user_id: userId, session_date: todayISO() })
    .select("id")
    .single();
  revalidatePath("/", "layout");
  redirect(created ? `/traning/${created.id}` : "/traning");
}

const finishSchema = z.object({
  id: z.uuid(),
  outcome: z.enum(["yes", "partly", "no"], { error: "Välj ett alternativ." }),
  reflection: optionalText(3000),
  intention: optionalText(2000),
});

export async function finishTraining(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase, userId } = await requireUser();
  const parsed = finishSchema.safeParse(formObject(formData));
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error) };
  const { id, ...rest } = parsed.data;
  const { data: session, error } = await supabase
    .from("training_sessions")
    .update(rest)
    .eq("id", id)
    .eq("user_id", userId)
    .select("id, session_date, teammate_play_id")
    .single();
  if (error || !session) return { error: dbErrorMessage(error) };

  // Var dagens fokus ett samarbete? Spara utvärderingen som ett försök (ett per träning).
  if (session.teammate_play_id) {
    await supabase.from("play_tries").delete().eq("training_session_id", session.id).eq("user_id", userId);
    await supabase.from("play_tries").insert({
      user_id: userId,
      play_id: session.teammate_play_id,
      training_session_id: session.id,
      tried_on: session.session_date,
      context: "training",
      outcome: OUTCOME_FROM_TRAINING[rest.outcome],
    });
  }
  revalidatePath("/", "layout");
  redirect("/traning?klar=1");
}

/** Tar bort en träning som ännu inte är utvärderad, så att spelaren kan välja ett annat fokus. */
export async function abandonTraining(formData: FormData) {
  const { supabase, userId } = await requireUser();
  const id = z.uuid().safeParse(formData.get("id"));
  if (id.success) {
    await supabase.from("training_sessions").delete().eq("id", id.data).eq("user_id", userId).is("outcome", null);
  }
  revalidatePath("/", "layout");
  redirect("/traning?byt=1");
}

export async function deleteTraining(formData: FormData) {
  const { supabase, userId } = await requireUser();
  const id = z.uuid().safeParse(formData.get("id"));
  if (id.success) await supabase.from("training_sessions").delete().eq("id", id.data).eq("user_id", userId);
  revalidatePath("/", "layout");
  redirect("/traning");
}

// =====================================================================
// Match
// =====================================================================
const matchSchema = z.object({
  opponent: requiredText(80, "Skriv motståndarens namn."),
  match_date: isoDate,
  venue: z
    .union([z.enum(["home", "away", "neutral"]), z.literal("")])
    .transform((v) => (v === "" ? null : v)),
});

export async function createMatch(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase, userId } = await requireUser();
  const parsed = matchSchema.safeParse(formObject(formData));
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error) };
  const { data: created, error } = await supabase
    .from("matches")
    .insert({ ...parsed.data, user_id: userId })
    .select("id")
    .single();
  if (error || !created) return { error: dbErrorMessage(error) };
  revalidatePath("/", "layout");
  redirect(`/match/${created.id}`);
}

export async function updateMatchFocus(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase, userId } = await requireUser();
  const parsed = z
    .object({ id: z.uuid(), focus_area_id: optionalUuid, my_focus: optionalText(2000) })
    .safeParse(formObject(formData));
  if (!parsed.success) return { error: "Kontrollera fälten." };
  const { id, ...rest } = parsed.data;
  const { error } = await supabase.from("matches").update(rest).eq("id", id).eq("user_id", userId);
  if (error) return { error: dbErrorMessage(error) };
  revalidatePath("/", "layout");
  return { ok: true, message: "Sparat." };
}

export async function deleteMatch(formData: FormData) {
  const { supabase, userId } = await requireUser();
  const id = z.uuid().safeParse(formData.get("id"));
  if (id.success) await supabase.from("matches").delete().eq("id", id.data).eq("user_id", userId);
  revalidatePath("/", "layout");
  redirect("/match");
}

const noteSchema = z.object({
  match_id: z.uuid(),
  category: z.enum(NOTE_CATEGORY_KEYS as [string, ...string[]]),
  title: optionalText(80),
  content: z.string().trim().max(2000, "Max 2000 tecken."),
  linked_note_id: optionalUuid,
});

export async function addMatchNote(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase, userId } = await requireUser();
  const parsed = noteSchema.safeParse(formObject(formData));
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error) };
  const note = parsed.data;
  if (note.category === "our_plays" && !note.title) {
    return { fieldErrors: { title: "Ge spelstarten ett namn." } };
  }
  if (note.category !== "our_plays" && !note.content) {
    return { fieldErrors: { content: "Skriv en anteckning." } };
  }
  if (note.linked_note_id) {
    // Kopplingen måste gå till en spelstart i samma match.
    const { data: target } = await supabase
      .from("match_notes")
      .select("id")
      .eq("id", note.linked_note_id)
      .eq("match_id", note.match_id)
      .eq("category", "our_plays")
      .eq("user_id", userId)
      .maybeSingle();
    if (!target) note.linked_note_id = null;
  }
  const { count } = await supabase
    .from("match_notes")
    .select("id", { count: "exact", head: true })
    .eq("match_id", note.match_id)
    .eq("category", note.category);
  const { error } = await supabase
    .from("match_notes")
    .insert({ ...note, user_id: userId, position: count ?? 0 });
  if (error) return { error: dbErrorMessage(error) };
  revalidatePath(`/match/${note.match_id}`);
  return { ok: true };
}

export async function deleteMatchNote(formData: FormData) {
  const { supabase, userId } = await requireUser();
  const parsed = z.object({ id: z.uuid(), match_id: z.uuid() }).safeParse(formObject(formData));
  if (!parsed.success) return;
  await supabase.from("match_notes").delete().eq("id", parsed.data.id).eq("user_id", userId);
  revalidatePath(`/match/${parsed.data.match_id}`);
}

const reflectionSchema = z.object({
  match_id: z.uuid(),
  did_well: optionalText(2000),
  unsolved: optionalText(2000),
  opponent_insight: optionalText(2000),
  take_forward: optionalText(2000),
  focus_area_id: optionalUuid,
  focus_outcome: z
    .union([z.enum(["yes", "partly", "no"]), z.literal("")])
    .optional()
    .transform((v) => (v ? v : null)),
});

export async function saveMatchReflection(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase, userId } = await requireUser();
  const parsed = reflectionSchema.safeParse(formObject(formData));
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error) };
  const { error } = await supabase
    .from("match_reflections")
    .upsert({ ...parsed.data, user_id: userId }, { onConflict: "match_id" });
  if (error) return { error: dbErrorMessage(error) };
  revalidatePath("/", "layout");
  redirect(`/match/${parsed.data.match_id}?reflektion=sparad`);
}

// =====================================================================
// Egna situationer
// =====================================================================
const customSituationSchema = z.object({
  id: optionalUuid,
  category: z.string().trim().min(1).max(40),
  title: requiredText(120, "Ge situationen ett namn."),
  description: optionalText(2000),
  questions: z
    .string()
    .optional()
    .transform((v) =>
      (v ?? "")
        .split("\n")
        .map((q) => q.trim())
        .filter(Boolean)
        .slice(0, 10),
    ),
  my_focus: optionalText(1000),
});

export async function saveCustomSituation(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase, userId } = await requireUser();
  const parsed = customSituationSchema.safeParse(formObject(formData));
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error) };
  const { id, ...rest } = parsed.data;
  if (id) {
    const { error } = await supabase.from("custom_situations").update(rest).eq("id", id).eq("user_id", userId);
    if (error) return { error: dbErrorMessage(error) };
    revalidatePath("/", "layout");
    redirect(`/situationer/egen/${id}`);
  }
  const { data: created, error } = await supabase
    .from("custom_situations")
    .insert({ ...rest, user_id: userId })
    .select("id")
    .single();
  if (error || !created) return { error: dbErrorMessage(error) };
  revalidatePath("/", "layout");
  redirect(`/situationer/egen/${created.id}`);
}

export async function deleteCustomSituation(formData: FormData) {
  const { supabase, userId } = await requireUser();
  const id = z.uuid().safeParse(formData.get("id"));
  if (id.success) await supabase.from("custom_situations").delete().eq("id", id.data).eq("user_id", userId);
  revalidatePath("/", "layout");
  redirect("/situationer?flik=egna");
}
