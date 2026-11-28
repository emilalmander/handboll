import Link from "next/link";
import type { ReactNode } from "react";
import { BottomNav, TopNavLinks } from "@/components/app-nav";
import { UserIcon } from "@/components/icons";
import { Logo } from "@/components/logo";
import { requireProfile } from "@/lib/auth";

export default async function AppLayout({ children }: { children: ReactNode }) {
  const { profile } = await requireProfile();
  const initial = (profile.display_name || "?").slice(0, 1).toUpperCase();

  return (
    <div className="min-h-dvh">
      <header className="sticky top-0 z-30 border-b border-line/60 bg-bg/80 backdrop-blur-lg">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-4 px-4">
          <Link href="/hem" aria-label="GAMEPLAN – hem">
            <Logo />
          </Link>
          <TopNavLinks />
          <Link
            href="/profil"
            aria-label="Profil och inställningar"
            className="grid h-9 w-9 place-items-center rounded-full border border-line bg-surface-2 text-sm font-bold text-text hover:border-line-strong"
          >
            {initial || <UserIcon className="h-5 w-5" />}
          </Link>
        </div>
      </header>
      <main className="mx-auto max-w-xl px-4 pb-32 pt-6 md:max-w-2xl md:pb-16">{children}</main>
      <BottomNav />
    </div>
  );
}
