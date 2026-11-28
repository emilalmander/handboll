import type { Metadata } from "next";
import Link from "next/link";
import { HistoryIcon, LockIcon } from "@/components/icons";
import { Card, ListLink, PageHeader, SectionTitle, buttonClass } from "@/components/ui";
import { signOut } from "@/lib/actions/auth";
import { requireProfile } from "@/lib/auth";
import { DeleteAccountForm, ProfileForm } from "./profile-forms";

export const metadata: Metadata = { title: "Profil" };

export default async function ProfilePage() {
  const { profile } = await requireProfile();

  return (
    <>
      <PageHeader eyebrow="Profil" title={profile.display_name || "Min profil"} subtitle="Dina uppgifter och inställningar." />

      <div className="grid gap-2">
        <ListLink href="/historik" title="Historik" meta="Tidigare fokus, veckor, träningar och matcher" leading={<HistoryIcon className="h-5 w-5 text-lime" />} />
        <ListLink href="/om-dina-data" title="Om dina data" meta="Vad som sparas och vem som kan se det" leading={<LockIcon className="h-5 w-5 text-sky" />} />
      </div>

      <SectionTitle>Spelarprofil</SectionTitle>
      <Card>
        <ProfileForm profile={profile} />
      </Card>

      <SectionTitle>Dina data</SectionTitle>
      <Card className="grid gap-3">
        <p className="text-sm text-muted">
          Allt du skriver är privat. Du kan när som helst ladda ner en kopia av all din data.
        </p>
        <a href="/profil/export" className={buttonClass("secondary")} download>
          Ladda ner mina data (JSON)
        </a>
        <Link href="/profil/nytt-losenord" className={buttonClass("ghost")}>
          Byt lösenord
        </Link>
        <form action={signOut}>
          <button type="submit" className={buttonClass("ghost", "md", "w-full")}>
            Logga ut
          </button>
        </form>
      </Card>

      <details className="group mt-6 rounded-[var(--radius-card)] border border-danger/30 bg-surface">
        <summary className="cursor-pointer list-none p-5 font-semibold text-danger">
          Radera konto <span className="float-right group-open:rotate-180">⌄</span>
        </summary>
        <div className="border-t border-danger/20 p-5">
          <DeleteAccountForm />
        </div>
      </details>
    </>
  );
}
