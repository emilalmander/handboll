import Link from "next/link";
import { cx } from "./ui";

/**
 * Flikar mellan sidor som hör ihop. Ligger alltid först på sidan, så att de står
 * på exakt samma plats oavsett vilken flik som är vald.
 */
function SectionTabs<K extends string>({
  label,
  tabs,
  active,
}: {
  label: string;
  tabs: readonly { key: K; href: string; label: string; tone?: "ember" }[];
  active: K;
}) {
  return (
    <nav
      aria-label={label}
      className="glass mb-6 grid gap-1 rounded-2xl border p-1 lg:max-w-md"
      style={{ gridTemplateColumns: `repeat(${tabs.length}, minmax(0, 1fr))` }}
    >
      {tabs.map((t) => {
        const on = active === t.key;
        return (
          <Link
            key={t.key}
            href={t.href}
            aria-current={on ? "page" : undefined}
            className={cx(
              "rounded-xl py-2.5 text-center text-[15px] font-semibold transition",
              on
                ? cx("bg-surface-3 shadow-[inset_0_1px_0_rgb(255_255_255/0.12)]", t.tone === "ember" ? "text-ember" : "text-lime")
                : "text-muted hover:text-text",
            )}
          >
            {t.label}
          </Link>
        );
      })}
    </nav>
  );
}

const PLAN_TABS = [
  { key: "plan", href: "/plan", label: "Plan" },
  { key: "vecka", href: "/vecka", label: "Veckan" },
  { key: "historik", href: "/historik", label: "Historik" },
] as const;

export function PlanTabs({ active }: { active: (typeof PLAN_TABS)[number]["key"] }) {
  return <SectionTabs label="Planens delar" tabs={PLAN_TABS} active={active} />;
}

const ACTIVITY_TABS = [
  { key: "traning", href: "/traning", label: "Träning" },
  { key: "match", href: "/match", label: "Match", tone: "ember" },
] as const;

/** Träning och match hör ihop (en knapp, "Aktivitet", i mobilmenyn). */
export function ActivityTabs({ active }: { active: (typeof ACTIVITY_TABS)[number]["key"] }) {
  return <SectionTabs label="Träning eller match" tabs={ACTIVITY_TABS} active={active} />;
}
