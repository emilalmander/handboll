"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { addDays, todayISO } from "@/lib/dates";
import { IDENTITY_QUESTIONS, type IdentityKey } from "@/lib/data/plan";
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

// ------------------------------------------------------------------ Spelidentitet
const identityKeys = IDENTITY_QUESTIONS.map((q) => q.key) as [IdentityKey, ...IdentityKey[]];

export async function saveIdentityAnswer(formData: FormData) {
  const { supabase, userId } = await requireUser();
  const parsed = z
    .object({
      key: z.enum(identityKeys),
      answer: optionalText(2000),
      next: z.string(),
    })
    .safeParse(formObject(formData));
  if (!parsed.success) redirect("/plan/identitet");

  const { key, answer, next } = parsed.data;
  const row: { user_id: string } & Partial<Record<IdentityKey, string | null>> = { user_id: userId };
  row[key] = answer;
  await supabase.from("player_identity").upsert(row, { onConflict: "user_id" });
  revalidatePath("/", "layout");
  redirect(next.startsWith("/plan") ? next : "/plan");
}

/** Alla frågor på en gång (redigering). */
export async function saveIdentityAll(formData: FormData) {
  const { supabase, userId } = await requireUser();
  const shape = Object.fromEntries(identityKeys.map((k) => [k, optionalText(2000)])) as Record<IdentityKey, ReturnType<typeof optionalText>>;
  const parsed = z.object(shape).safeParse(formObject(formData));
  if (!parsed.success) redirect("/plan/identitet?alla=1");
  await supabase.from("player_identity").upsert({ user_id: userId, ...parsed.data }, { onConflict: "user_id" });
  revalidatePath("/", "layout");
  redirect("/plan?identitet=sparad");
}

// ------------------------------------------------------------------ Styrkor, möjligheter, begränsningar
const traitSchema = z.object({
  kind: z.enum(["strength", "opportunity", "limitation"]),
  text: requiredText(300, "Skriv något kort."),
});

export async function addTrait(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase, userId } = await requireUser();
  const parsed = traitSchema.safeParse(formObject(formData));
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error) };
  const { error } = await supabase.from("player_traits").insert({ ...parsed.data, user_id: userId });
  if (error) return { error: dbErrorMessage(error) };
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function archiveTrait(formData: FormData) {
  const { supabase, userId } = await requireUser();
  const id = z.uuid().safeParse(formData.get("id"));
  if (!id.success) return;
  await supabase
    .from("player_traits")
    .update({ archived_at: new Date().toISOString() })
    .eq("id", id.data)
    .eq("user_id", userId);
  revalidatePath("/", "layout");
}

/** Ångra: lägger tillbaka en borttagen styrka/möjlighet/begränsning. */
export async function restoreTrait(formData: FormData) {
  const { supabase, userId } = await requireUser();
  const id = z.uuid().safeParse(formData.get("id"));
  if (!id.success) return;
  await supabase.from("player_traits").update({ archived_at: null }).eq("id", id.data).eq("user_id", userId);
  revalidatePath("/", "layout");
}

// ------------------------------------------------------------------ Fokusområden
const focusSchema = z.object({
  level: z.enum(["main", "complement"]),
  area: z.enum(["attack", "defense", "collaboration", "mental", "physical"]),
  approach: z
    .union([z.enum(["strength", "opportunity", "limitation"]), z.literal("")])
    .transform((v) => (v === "" ? null : v)),
  title: requiredText(120, "Ge ditt fokus en kort rubrik."),
  what: optionalText(2000),
  how: optionalText(2000),
  why: optionalText(2000),
  situation_slug: slug,
  custom_situation_id: optionalUuid,
  review_on: z
    .union([isoDate, z.literal("")])
    .optional()
    .transform((v) => (v ? v : null)),
});

export async function createFocus(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase, userId } = await requireUser();
  const parsed = focusSchema.safeParse(formObject(formData));
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error), error: "Kontrollera fälten." };
  const data = parsed.data;

  // Fysiska fokusområden har ett längre perspektiv – minst en månad.
  const today = todayISO();
  if (data.area === "physical" && (!data.review_on || data.review_on < addDays(today, 28))) {
    data.review_on = addDays(today, 30);
  }

  if (data.level === "complement") {
    const { count } = await supabase
      .from("focus_areas")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId)
      .eq("level", "complement")
      .is("ended_at", null);
    if ((count ?? 0) >= 3) {
      return { error: "Du har redan tre kompletterande fokusområden. Avsluta ett innan du lägger till ett nytt." };
    }
  } else {
    // Ett nytt huvudfokus ersätter det nuvarande, som flyttas till historiken.
    await supabase
      .from("focus_areas")
      .update({ ended_at: new Date().toISOString() })
      .eq("user_id", userId)
      .eq("level", "main")
      .is("ended_at", null);
  }

  const { data: created, error } = await supabase
    .from("focus_areas")
    .insert({ ...data, user_id: userId })
    .select("id")
    .single();
  if (error || !created) return { error: dbErrorMessage(error) };

  revalidatePath("/", "layout");
  redirect(`/plan/fokus/${created.id}?ny=1`);
}

const focusUpdateSchema = z.object({
  id: z.uuid(),
  title: requiredText(120, "Ge ditt fokus en kort rubrik."),
  what: optionalText(2000),
  how: optionalText(2000),
  why: optionalText(2000),
  review_on: z
    .union([isoDate, z.literal("")])
    .optional()
    .transform((v) => (v ? v : null)),
});

export async function updateFocus(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase, userId } = await requireUser();
  const parsed = focusUpdateSchema.safeParse(formObject(formData));
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error), error: "Kontrollera fälten." };
  const { id, ...rest } = parsed.data;
  const { error } = await supabase.from("focus_areas").update(rest).eq("id", id).eq("user_id", userId);
  if (error) return { error: dbErrorMessage(error) };
  revalidatePath("/", "layout");
  return { ok: true, message: "Sparat." };
}

export async function endFocus(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase, userId } = await requireUser();
  const parsed = z
    .object({ id: z.uuid(), end_reflection: optionalText(2000) })
    .safeParse(formObject(formData));
  if (!parsed.success) return { error: "Något gick fel." };
  const { error } = await supabase
    .from("focus_areas")
    .update({ ended_at: new Date().toISOString(), end_reflection: parsed.data.end_reflection })
    .eq("id", parsed.data.id)
    .eq("user_id", userId);
  if (error) return { error: dbErrorMessage(error) };
  revalidatePath("/", "layout");
  redirect("/plan?avslutat=1");
}

export async function promoteFocus(formData: FormData) {
  const { supabase } = await requireUser();
  const id = z.uuid().safeParse(formData.get("id"));
  if (!id.success) return;
  await supabase.rpc("promote_focus", { target: id.data });
  revalidatePath("/", "layout");
  redirect(`/plan/fokus/${id.data}`);
}

// ------------------------------------------------------------------ Påminnelser
export async function dismissNudge(formData: FormData) {
  const { supabase, userId } = await requireUser();
  const key = z.string().min(1).max(120).safeParse(formData.get("key"));
  if (!key.success) return;
  await supabase
    .from("nudge_dismissals")
    .upsert({ user_id: userId, nudge_key: key.data, dismissed_at: new Date().toISOString() });
  revalidatePath("/", "layout");
}
