"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ComponentType, SVGProps } from "react";
import { BankIcon, BoardIcon, HistoryIcon, HomeIcon, MatchIcon, PlanIcon, TeamIcon, TrainingIcon, UserIcon } from "./icons";
import { Logo } from "./logo";
import { cx } from "./ui";

type Item = {
  href: string;
  label: string;
  Icon: ComponentType<SVGProps<SVGSVGElement>>;
  match: string[];
};

/** Huvudmenyn – samma sex mål på alla skärmstorlekar. */
const ITEMS: Item[] = [
  { href: "/hem", label: "Hem", Icon: HomeIcon, match: ["/hem"] },
  { href: "/traning", label: "Träning", Icon: TrainingIcon, match: ["/traning"] },
  { href: "/match", label: "Match", Icon: MatchIcon, match: ["/match"] },
  { href: "/samarbeten", label: "Samarbeten", Icon: TeamIcon, match: ["/samarbeten"] },
  { href: "/plan", label: "Plan", Icon: PlanIcon, match: ["/plan", "/vecka", "/historik"] },
  { href: "/situationer", label: "Situationer", Icon: BankIcon, match: ["/situationer"] },
];

/** Tränarens meny: lagen, situationsbanken och profilen. */
const COACH_ITEMS: Item[] = [
  { href: "/tranare", label: "Mina lag", Icon: BoardIcon, match: ["/tranare"] },
  { href: "/situationer", label: "Situationer", Icon: BankIcon, match: ["/situationer"] },
];
const COACH_BOTTOM: Item[] = [
  ...COACH_ITEMS,
  { href: "/profil", label: "Profil", Icon: UserIcon, match: ["/profil"] },
];

function isActive(pathname: string, prefixes: string[]) {
  return prefixes.some((p) => pathname === p || pathname.startsWith(p + "/"));
}

/**
 * Mobil och surfplatta: en flytande glas-pill längst ner (tummens zon).
 * Döljs på dator där sidomenyn tar över.
 */
export function BottomNav({ coach = false }: { coach?: boolean }) {
  const pathname = usePathname();
  const items = coach ? COACH_BOTTOM : ITEMS;
  return (
    <nav
      aria-label="Huvudmeny"
      className={cx(
        "glass fixed bottom-[calc(env(safe-area-inset-bottom)+10px)] left-1/2 z-40 -translate-x-1/2 rounded-[26px] border !border-line-strong p-1 lg:hidden",
        coach ? "w-[min(360px,calc(100%-16px))]" : "w-[min(600px,calc(100%-16px))]",
      )}
    >
      <ul className={cx("grid", coach ? "grid-cols-3" : "grid-cols-6")}>
        {items.map(({ href, label, Icon, match }) => {
          const active = isActive(pathname, match);
          const accent = href === "/match" ? "text-ember" : "text-lime";
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={cx(
                  "flex flex-col items-center gap-0.5 rounded-[22px] py-2 text-[10.5px] font-semibold tracking-[-0.01em] transition max-[380px]:text-[9.5px] max-[380px]:tracking-[-0.02em] sm:text-[11px]",
                  active
                    ? cx(accent, "bg-white/10 shadow-[inset_0_1px_0_rgb(255_255_255/0.12)]")
                    : "text-faint hover:text-muted",
                )}
              >
                <Icon className="h-6 w-6" />
                <span className="max-w-full truncate">{label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

const SIDE_ITEMS: Item[] = [
  ...ITEMS.map((it) => (it.href === "/plan" ? { ...it, match: ["/plan", "/vecka"] } : it)),
  { href: "/historik", label: "Historik", Icon: HistoryIcon, match: ["/historik"] },
];

/** Dator (≥ 1024 px): fast glas-sidomeny till vänster. */
export function SideNav({ name, initial, coach = false }: { name: string; initial: string; coach?: boolean }) {
  const pathname = usePathname();
  const items = coach ? COACH_ITEMS : SIDE_ITEMS;
  const profileActive = isActive(pathname, ["/profil"]);
  return (
    <aside
      aria-label="Sidomeny"
      className="glass fixed bottom-3.5 left-3.5 top-3.5 z-40 hidden w-[236px] flex-col rounded-[26px] border !border-line-strong p-3 lg:flex"
    >
      <Link href="/hem" aria-label="GAMEPLAN – hem" className="mb-5 px-2.5 pt-2">
        <Logo />
      </Link>
      <nav aria-label="Huvudmeny">
        <ul className="grid gap-1">
          {items.map(({ href, label, Icon, match }) => {
            const active = isActive(pathname, match);
            const accent = href === "/match" ? "text-ember" : "text-lime";
            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={cx(
                    "flex items-center gap-3 rounded-2xl px-3 py-2.5 text-[15px] font-semibold transition",
                    active
                      ? "bg-white/10 text-text shadow-[inset_0_1px_0_rgb(255_255_255/0.12)]"
                      : "text-muted hover:bg-white/5 hover:text-text",
                  )}
                >
                  <Icon className={cx("h-5 w-5", active ? accent : "text-faint")} />
                  {label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      <div className="mt-auto border-t border-line pt-3">
        <Link
          href="/profil"
          aria-current={profileActive ? "page" : undefined}
          className={cx(
            "flex items-center gap-3 rounded-2xl px-2.5 py-2 transition",
            profileActive ? "bg-white/10" : "hover:bg-white/5",
          )}
        >
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-line-strong bg-surface-2 text-sm font-bold">
            {initial}
          </span>
          <span className="min-w-0">
            <span className="block truncate text-sm font-semibold">{name}</span>
            <span className="block text-xs text-faint">{coach ? "Tränare · profil" : "Profil och data"}</span>
          </span>
        </Link>
      </div>
    </aside>
  );
}
