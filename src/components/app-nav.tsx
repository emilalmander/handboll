"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BankIcon, HomeIcon, MatchIcon, PlanIcon, TrainingIcon } from "./icons";
import { cx } from "./ui";

const ITEMS = [
  { href: "/hem", label: "Hem", Icon: HomeIcon, match: ["/hem"] },
  { href: "/traning", label: "Träning", Icon: TrainingIcon, match: ["/traning"] },
  { href: "/match", label: "Match", Icon: MatchIcon, match: ["/match"] },
  { href: "/plan", label: "Plan", Icon: PlanIcon, match: ["/plan", "/vecka", "/historik"] },
  { href: "/situationer", label: "Situationer", Icon: BankIcon, match: ["/situationer"] },
];

function isActive(pathname: string, prefixes: string[]) {
  return prefixes.some((p) => pathname === p || pathname.startsWith(p + "/"));
}

export function BottomNav() {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Huvudmeny"
      className="pb-safe fixed inset-x-0 bottom-0 z-40 border-t border-line bg-bg/90 backdrop-blur-lg md:hidden"
    >
      <ul className="mx-auto grid max-w-xl grid-cols-5">
        {ITEMS.map(({ href, label, Icon, match }) => {
          const active = isActive(pathname, match);
          const accent = href === "/match" ? "text-ember" : "text-lime";
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={cx(
                  "flex flex-col items-center gap-1 py-2.5 text-[11px] font-semibold transition",
                  active ? accent : "text-faint hover:text-muted",
                )}
              >
                <Icon className="h-6 w-6" />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export function TopNavLinks() {
  const pathname = usePathname();
  return (
    <ul className="hidden items-center gap-1 md:flex">
      {ITEMS.map(({ href, label, match }) => {
        const active = isActive(pathname, match);
        return (
          <li key={href}>
            <Link
              href={href}
              aria-current={active ? "page" : undefined}
              className={cx(
                "rounded-xl px-3 py-2 text-sm font-semibold transition",
                active ? "bg-surface-2 text-text" : "text-muted hover:text-text",
              )}
            >
              {label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
