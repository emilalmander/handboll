import Link from "next/link";
import type { ReactNode } from "react";
import { BottomNav, SideNav } from "@/components/app-nav";
import { UserIcon } from "@/components/icons";
import { Logo } from "@/components/logo";
import { requireProfile } from "@/lib/auth";

/**
 * Appens skal. Se docs/DESIGN.md:
 * - mobil (< 640 px): toppbar + flytande bottenmeny, en kolumn
 * - surfplatta (640–1023 px): samma navigation, bredare innehåll och två kolumner i listor
 * - dator (≥ 1024 px): fast sidomeny, inget toppfält, två kolumner på översiktssidor
 */
export default async function AppLayout({ children }: { children: ReactNode }) {
  const { profile } = await requireProfile();
  const coach = profile.role === "coach";
  const name = profile.display_name || (coach ? "Tränare" : "Spelare");
  const initial = name.slice(0, 1).toUpperCase();

  return (
    <div className="min-h-dvh">
      <header className="glass-bar sticky top-0 z-30 border-b border-line lg:hidden">
        <div className="mx-auto flex h-[60px] max-w-[840px] items-center justify-between gap-4 px-4 sm:px-6">
          <Link href="/hem" aria-label="GAMEPLAN – hem">
            <Logo />
          </Link>
          <Link
            href="/profil"
            aria-label="Profil och inställningar"
            className="btn-glass grid h-9 w-9 place-items-center rounded-full text-sm font-bold text-text"
          >
            {initial || <UserIcon className="h-5 w-5" />}
          </Link>
        </div>
      </header>
      <SideNav name={name} initial={initial} coach={coach} />
      <div className="lg:pl-[264px]">
        <main className="mx-auto max-w-xl px-4 pb-32 pt-6 sm:px-6 md:max-w-[840px] lg:max-w-[1120px] lg:px-8 lg:pb-16 lg:pt-8">
          {children}
        </main>
      </div>
      <BottomNav coach={coach} />
    </div>
  );
}
