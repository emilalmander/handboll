import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Logo } from "@/components/logo";
import { getProfile, requireUser } from "@/lib/auth";
import { OnboardingWizard } from "./onboarding-wizard";

export const metadata: Metadata = { title: "Kom igång" };

export default async function OnboardingPage() {
  await requireUser();
  const profile = await getProfile();
  if (!profile) redirect("/logga-in");
  if (profile.role === "coach") redirect("/tranare");
  if (profile.onboarded_at) redirect("/hem");

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col px-5 pb-10 pt-8">
      <Logo />
      <div className="mt-10 flex-1">
        <OnboardingWizard
          defaults={{
            display_name: profile.display_name,
            birth_year: profile.birth_year,
            handedness: profile.handedness,
            attack_positions: profile.attack_positions,
            attack_primary: profile.attack_primary,
            defense_positions: profile.defense_positions,
            defense_primary: profile.defense_primary,
          }}
        />
      </div>
    </main>
  );
}
