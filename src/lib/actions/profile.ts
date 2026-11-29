"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { ATTACK_CODES, DEFENSE_CODES } from "@/lib/positions";
import { dbErrorMessage, fieldErrors, safeNext, type ActionState } from "@/lib/validation";

const currentYear = new Date().getFullYear();

const profileSchema = z
  .object({
    display_name: z.string().trim().min(1, "Skriv ditt namn eller smeknamn.").max(60, "Max 60 tecken."),
    birth_year: z
      .union([z.literal(""), z.coerce.number().int().min(currentYear - 80, "Ogiltigt år.").max(currentYear - 8, "Ogiltigt år.")])
      .transform((v) => (v === "" ? null : v)),
    handedness: z
      .union([z.enum(["right", "left"]), z.literal("")])
      .transform((v) => (v === "" ? null : v)),
    attack_positions: z.array(z.enum(ATTACK_CODES)).min(1, "Välj minst en position i anfall."),
    attack_primary: z.string().optional(),
    defense_positions: z.array(z.enum(DEFENSE_CODES)).min(1, "Välj minst en position i försvar."),
    defense_primary: z.string().optional(),
  })
  .transform((v) => ({
    ...v,
    attack_positions: [...new Set(v.attack_positions)],
    defense_positions: [...new Set(v.defense_positions)],
    attack_primary:
      v.attack_primary && (v.attack_positions as string[]).includes(v.attack_primary)
        ? v.attack_primary
        : v.attack_positions[0],
    defense_primary:
      v.defense_primary && (v.defense_positions as string[]).includes(v.defense_primary)
        ? v.defense_primary
        : v.defense_positions[0],
  }));

function readProfileForm(formData: FormData) {
  return {
    display_name: formData.get("display_name") ?? "",
    birth_year: formData.get("birth_year") ?? "",
    handedness: formData.get("handedness") ?? "",
    attack_positions: formData.getAll("attack_positions"),
    attack_primary: formData.get("attack_primary") ?? undefined,
    defense_positions: formData.getAll("defense_positions"),
    defense_primary: formData.get("defense_primary") ?? undefined,
  };
}

export async function saveProfile(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase, userId } = await requireUser();
  const parsed = profileSchema.safeParse(readProfileForm(formData));
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error), error: "Kontrollera uppgifterna." };

  const isOnboarding = formData.get("onboarding") === "1";
  const { error } = await supabase
    .from("profiles")
    .update({
      ...parsed.data,
      ...(isOnboarding ? { onboarded_at: new Date().toISOString() } : {}),
    })
    .eq("id", userId);
  if (error) return { error: dbErrorMessage(error) };

  revalidatePath("/", "layout");
  if (isOnboarding) redirect(safeNext(formData.get("next"), "/hem"));
  return { ok: true, message: "Profilen är sparad." };
}

export async function deleteAccount(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase } = await requireUser();
  if (formData.get("confirm") !== "RADERA") {
    return { fieldErrors: { confirm: "Skriv RADERA för att bekräfta." } };
  }
  const { error } = await supabase.rpc("delete_my_account");
  if (error) return { error: "Kontot kunde inte raderas. Försök igen." };
  await supabase.auth.signOut();
  redirect("/?raderad=1");
}

const nameSchema = z.object({
  display_name: z.string().trim().min(1, "Skriv ditt namn.").max(60, "Max 60 tecken."),
});

/** Tränare har ingen spelarprofil – bara namnet går att ändra. */
export async function saveDisplayName(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase, userId } = await requireUser();
  const parsed = nameSchema.safeParse({ display_name: formData.get("display_name") ?? "" });
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error) };
  const { error } = await supabase.from("profiles").update(parsed.data).eq("id", userId);
  if (error) return { error: dbErrorMessage(error) };
  revalidatePath("/", "layout");
  return { ok: true, message: "Namnet är sparat." };
}
