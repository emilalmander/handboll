"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { todayISO } from "@/lib/dates";
import { ATTACK_CODES } from "@/lib/positions";
import { parsePlayNames } from "@/lib/samarbeten";
import {
  dbErrorMessage,
  fieldErrors,
  formObject,
  optionalText,
  requiredText,
  type ActionState,
} from "@/lib/validation";

const emptyToNull = <T extends z.ZodType>(schema: T) =>
  z
    .union([schema, z.literal(""), z.null()])
    .optional()
    .transform((v) => (v === "" || v === undefined ? null : v) as z.output<T> | null);

const status = z.enum(["testing", "works", "dropped"]);

// =====================================================================
// Medspelare
// =====================================================================
const teammateSchema = z
  .object({
    id: emptyToNull(z.uuid()),
    shirt_number: emptyToNull(
      z.coerce.number({ error: "Skriv ett nummer." }).int("Skriv ett heltal.").min(0, "0–99.").max(99, "0–99."),
    ),
    name: optionalText(40),
    position: emptyToNull(z.enum(ATTACK_CODES as [string, ...string[]])),
    handedness: emptyToNull(z.enum(["right", "left"])),
    role: optionalText(80),
    plays: optionalText(2000),
    initial_status: z.enum(["testing", "works"]).optional().default("testing"),
  })
  .refine((t) => t.shirt_number !== null || t.name !== null, {
    message: "Skriv nummer, namn eller båda.",
    path: ["shirt_number"],
  });

export async function saveTeammate(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase, userId } = await requireUser();
  const parsed = teammateSchema.safeParse(formObject(formData));
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error), error: "Kontrollera fälten." };
  const { id, plays, initial_status, ...rest } = parsed.data;

  if (id) {
    const { error } = await supabase.from("teammates").update(rest).eq("id", id).eq("user_id", userId);
    if (error) return { error: dbErrorMessage(error) };
    revalidatePath("/", "layout");
    redirect(`/samarbeten/${id}`);
  }

  const { data: created, error } = await supabase
    .from("teammates")
    .insert({ ...rest, user_id: userId })
    .select("id")
    .single();
  if (error || !created) return { error: dbErrorMessage(error) };

  const names = parsePlayNames(plays ?? "");
  if (names.length) {
    const { error: playError } = await supabase
      .from("teammate_plays")
      .insert(names.map((name) => ({ name, status: initial_status, teammate_id: created.id, user_id: userId })));
    if (playError) return { error: dbErrorMessage(playError) };
  }
  revalidatePath("/", "layout");
  redirect(`/samarbeten/${created.id}?ny=1`);
}

export async function deleteTeammate(formData: FormData) {
  const { supabase, userId } = await requireUser();
  const id = z.uuid().safeParse(formData.get("id"));
  if (id.success) await supabase.from("teammates").delete().eq("id", id.data).eq("user_id", userId);
  revalidatePath("/", "layout");
  redirect("/samarbeten?borttagen=1");
}

// =====================================================================
// Samarbeten
// =====================================================================
const addPlaysSchema = z.object({
  teammate_id: z.uuid(),
  names: requiredText(400, "Skriv vad samarbetet heter."),
  note: optionalText(1000),
  status: z.enum(["testing", "works"]).optional().default("testing"),
});

/** Lägger till ett eller flera samarbeten ("Wanne, Aranäs" blir två). */
export async function addPlays(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase, userId } = await requireUser();
  const parsed = addPlaysSchema.safeParse(formObject(formData));
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error) };
  const { teammate_id, names, note, status: initial } = parsed.data;
  const list = parsePlayNames(names);
  if (!list.length) return { fieldErrors: { names: "Skriv vad samarbetet heter." } };
  const { error } = await supabase.from("teammate_plays").insert(
    list.map((name) => ({
      name,
      note: list.length === 1 ? note : null,
      status: initial,
      teammate_id,
      user_id: userId,
    })),
  );
  if (error) return { error: dbErrorMessage(error) };
  revalidatePath("/", "layout");
  return { ok: true, message: list.length === 1 ? `${list[0]} är tillagt.` : `${list.length} samarbeten är tillagda.` };
}

const updatePlaySchema = z.object({
  id: z.uuid(),
  name: requiredText(60, "Skriv vad samarbetet heter."),
  note: optionalText(1000),
});

export async function updatePlay(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase, userId } = await requireUser();
  const parsed = updatePlaySchema.safeParse(formObject(formData));
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error) };
  const { id, ...rest } = parsed.data;
  const { error } = await supabase.from("teammate_plays").update(rest).eq("id", id).eq("user_id", userId);
  if (error) return { error: dbErrorMessage(error) };
  revalidatePath("/", "layout");
  return { ok: true, message: "Sparat." };
}

/** Behåll (funkar), ta bort (borttaget) eller testa igen. */
export async function setPlayStatus(formData: FormData) {
  const { supabase, userId } = await requireUser();
  const parsed = z.object({ id: z.uuid(), status }).safeParse(formObject(formData));
  if (!parsed.success) return;
  await supabase
    .from("teammate_plays")
    .update({ status: parsed.data.status })
    .eq("id", parsed.data.id)
    .eq("user_id", userId);
  revalidatePath("/", "layout");
}

export async function deletePlay(formData: FormData) {
  const { supabase, userId } = await requireUser();
  const id = z.uuid().safeParse(formData.get("id"));
  if (id.success) await supabase.from("teammate_plays").delete().eq("id", id.data).eq("user_id", userId);
  revalidatePath("/", "layout");
}

// =====================================================================
// Försök
// =====================================================================
const trySchema = z.object({
  play_id: z.uuid(),
  context: z.enum(["training", "match"]),
  outcome: z.enum(["good", "mixed", "bad"]),
  note: optionalText(300),
});

export async function logTry(formData: FormData) {
  const { supabase, userId } = await requireUser();
  const parsed = trySchema.safeParse(formObject(formData));
  if (!parsed.success) return;
  await supabase.from("play_tries").insert({ ...parsed.data, tried_on: todayISO(), user_id: userId });
  revalidatePath("/", "layout");
}

export async function deleteTry(formData: FormData) {
  const { supabase, userId } = await requireUser();
  const id = z.uuid().safeParse(formData.get("id"));
  if (id.success) await supabase.from("play_tries").delete().eq("id", id.data).eq("user_id", userId);
  revalidatePath("/", "layout");
}
