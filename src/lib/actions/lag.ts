"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getProfile, requireUser } from "@/lib/auth";
import { newInviteCode, normalizeInviteCode, INVITE_LENGTH } from "@/lib/lag";
import {
  dbErrorMessage,
  fieldErrors,
  formObject,
  optionalText,
  requiredText,
  type ActionState,
} from "@/lib/validation";

const checkbox = z
  .union([z.literal("on"), z.literal("true"), z.literal(""), z.null()])
  .optional()
  .transform((v) => v === "on" || v === "true");

async function requireCoach() {
  const ctx = await requireUser();
  const profile = await getProfile();
  if (profile?.role !== "coach") redirect("/hem");
  return ctx;
}

// =====================================================================
// Tränaren
// =====================================================================
const groupNameSchema = z.object({ name: requiredText(40, "Ge gruppen ett namn.") });

export async function createGroup(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase } = await requireCoach();
  const parsed = groupNameSchema.safeParse(formObject(formData));
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error) };

  // En ny kod är nästan alltid ledig – försök några gånger om den inte är det.
  for (let attempt = 0; attempt < 4; attempt++) {
    const { data, error } = await supabase
      .from("groups")
      .insert({ name: parsed.data.name, invite_code: newInviteCode() })
      .select("id")
      .single();
    if (data) {
      revalidatePath("/", "layout");
      redirect(`/tranare/${data.id}?ny=1`);
    }
    if (error?.code !== "23505") return { error: dbErrorMessage(error) };
  }
  return { error: "Kunde inte skapa en kod. Försök igen." };
}

export async function renameGroup(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase, userId } = await requireCoach();
  const parsed = groupNameSchema.extend({ id: z.uuid() }).safeParse(formObject(formData));
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error) };
  const { error } = await supabase
    .from("groups")
    .update({ name: parsed.data.name })
    .eq("id", parsed.data.id)
    .eq("coach_id", userId);
  if (error) return { error: dbErrorMessage(error) };
  revalidatePath("/", "layout");
  return { ok: true, message: "Namnet är ändrat." };
}

export async function regenerateInviteCode(formData: FormData) {
  const { supabase, userId } = await requireCoach();
  const id = z.uuid().parse(formData.get("id"));
  for (let attempt = 0; attempt < 4; attempt++) {
    const { error } = await supabase
      .from("groups")
      .update({ invite_code: newInviteCode() })
      .eq("id", id)
      .eq("coach_id", userId);
    if (error?.code !== "23505") break;
  }
  revalidatePath(`/tranare/${id}`);
}

export async function deleteGroup(formData: FormData) {
  const { supabase, userId } = await requireCoach();
  const id = z.uuid().parse(formData.get("id"));
  await supabase.from("groups").delete().eq("id", id).eq("coach_id", userId);
  revalidatePath("/", "layout");
  redirect("/tranare?raderad=1");
}

export async function removeMember(formData: FormData) {
  const { supabase } = await requireCoach();
  const group_id = z.uuid().parse(formData.get("group_id"));
  const user_id = z.uuid().parse(formData.get("user_id"));
  await supabase.from("group_members").delete().eq("group_id", group_id).eq("user_id", user_id);
  revalidatePath(`/tranare/${group_id}`);
}

const replySchema = z.object({
  id: z.uuid(),
  group_id: z.uuid(),
  intent: z.enum(["reply", "done"]).catch("reply"),
  reply: optionalText(1000),
});

/**
 * Tränaren svarar på en begäran om återkoppling ("reply") eller markerar den
 * som klar utan svar ("done"). Båda flyttar den till historiken under spelaren.
 * Ett svar kan också skrivas eller ändras i efterhand.
 */
export async function replyToFeedback(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase } = await requireCoach();
  const parsed = replySchema.safeParse(formObject(formData));
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error) };
  const { id, group_id, intent, reply } = parsed.data;
  if (intent === "reply" && !reply) return { fieldErrors: { reply: "Skriv ett svar." } };

  const { data: current } = await supabase.from("feedback_requests").select("resolved_at").eq("id", id).maybeSingle();
  if (!current) return { error: "Hittade inte frågan." };
  const changes: { resolved_at?: string; reply?: string | null } = {};
  if (!current.resolved_at) changes.resolved_at = new Date().toISOString();
  if (intent === "reply") changes.reply = reply;

  const { data: saved, error } = await supabase.from("feedback_requests").update(changes).eq("id", id).select("id");
  if (error) return { error: dbErrorMessage(error) };
  if (!saved?.length) return { error: "Det gick inte att spara. Ladda om sidan och försök igen." };
  revalidatePath(`/tranare/${group_id}`);
  revalidatePath("/tranare");
  return { ok: true, message: intent === "reply" ? "Svaret är skickat." : "Markerad som klar." };
}

// =====================================================================
// Spelaren
// =====================================================================
const sharingFields = {
  member_name: optionalText(40),
  share_activity: checkbox,
  share_focus: checkbox,
  share_plays: checkbox,
};

const joinSchema = z.object({
  code: z
    .string()
    .transform(normalizeInviteCode)
    .refine((c) => c.length === INVITE_LENGTH, `Koden har ${INVITE_LENGTH} tecken, t.ex. ABCD-EF23.`),
  ...sharingFields,
});

export async function joinGroup(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase } = await requireUser();
  const parsed = joinSchema.safeParse(formObject(formData));
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error) };
  const { code, member_name, share_activity, share_focus, share_plays } = parsed.data;

  const { data, error } = await supabase.rpc("join_group", {
    code,
    member_name: member_name ?? undefined,
    activity: share_activity,
    focus: share_focus,
    plays: share_plays,
  });
  if (error) {
    if (error.code === "P0002") return { fieldErrors: { code: "Ingen grupp har den koden. Kontrollera med tränaren." } };
    return { error: error.code === "P0001" ? error.message : dbErrorMessage(error) };
  }
  revalidatePath("/", "layout");
  redirect(`/profil/lag?med=${data}`);
}

const sharingSchema = z.object({ group_id: z.uuid(), ...sharingFields });

export async function updateSharing(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase, userId } = await requireUser();
  const parsed = sharingSchema.safeParse(formObject(formData));
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error) };
  const { group_id, member_name, ...shares } = parsed.data;
  const { error } = await supabase
    .from("group_members")
    .update({ ...shares, ...(member_name ? { display_name: member_name } : {}) })
    .eq("group_id", group_id)
    .eq("user_id", userId);
  if (error) return { error: dbErrorMessage(error) };
  revalidatePath("/profil/lag");
  return { ok: true, message: "Sparat. Tränaren ser nu bara det du valt." };
}

export async function leaveGroup(formData: FormData) {
  const { supabase, userId } = await requireUser();
  const group_id = z.uuid().parse(formData.get("group_id"));
  await supabase.from("group_members").delete().eq("group_id", group_id).eq("user_id", userId);
  revalidatePath("/", "layout");
  redirect("/profil/lag?lamnat=1");
}

const feedbackSchema = z.object({ group_id: z.uuid(), message: optionalText(300) });

export async function requestFeedback(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase } = await requireUser();
  const parsed = feedbackSchema.safeParse(formObject(formData));
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error) };
  const { error } = await supabase.from("feedback_requests").insert(parsed.data);
  if (error) {
    if (error.code === "23505") return { error: "Du har redan bett om återkoppling. Tränaren har sett det." };
    return { error: dbErrorMessage(error) };
  }
  revalidatePath("/profil/lag");
  return { ok: true, message: "Tränaren ser att du vill ha återkoppling." };
}

export async function withdrawFeedback(formData: FormData) {
  const { supabase, userId } = await requireUser();
  const id = z.uuid().parse(formData.get("id"));
  await supabase.from("feedback_requests").delete().eq("id", id).eq("user_id", userId);
  revalidatePath("/profil/lag");
}
