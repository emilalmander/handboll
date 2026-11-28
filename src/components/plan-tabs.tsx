import Link from "next/link";
import { cx } from "./ui";

const TABS = [
  { key: "plan", href: "/plan", label: "Plan" },
  { key: "vecka", href: "/vecka", label: "Veckan" },
  { key: "historik", href: "/historik", label: "Historik" },
] as const;

export function PlanTabs({ active }: { active: (typeof TABS)[number]["key"] }) {
  return (
    <nav aria-label="Planens delar" className="mb-6 grid grid-cols-3 gap-1 rounded-2xl border border-line bg-surface p-1">
      {TABS.map((t) => (
        <Link
          key={t.key}
          href={t.href}
          aria-current={active === t.key ? "page" : undefined}
          className={cx(
            "rounded-xl py-2 text-center text-sm font-semibold transition",
            active === t.key ? "bg-surface-3 text-text" : "text-muted hover:text-text",
          )}
        >
          {t.label}
        </Link>
      ))}
    </nav>
  );
}
