import Link from "next/link";
import type { Tables } from "@/lib/database.types";
import { APPROACHES, AREAS, areaTone, type Approach, type Area } from "@/lib/labels";
import { Badge, ChevronRight, cx } from "./ui";

type Focus = Tables<"focus_areas">;

export function FocusBadges({ focus }: { focus: Pick<Focus, "area" | "approach"> }) {
  return (
    <span className="flex flex-wrap gap-1.5">
      <Badge tone={areaTone(focus.area)}>{AREAS[focus.area as Area] ?? focus.area}</Badge>
      {focus.approach && (
        <Badge tone={APPROACHES[focus.approach as Approach].tone}>{APPROACHES[focus.approach as Approach].short}</Badge>
      )}
    </span>
  );
}

/** Stort kort för huvudfokus. */
export function MainFocusCard({ focus, href }: { focus: Focus; href?: string }) {
  const content = (
    <div className="relative overflow-hidden rounded-[var(--radius-card)] border border-lime/30 bg-gradient-to-br from-surface-2 to-surface p-5">
      <div aria-hidden className="absolute -right-10 -top-10 h-32 w-32 rounded-full border-[14px] border-lime/10" />
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-lime">Huvudfokus</p>
      <h3 className="mt-1.5 font-display text-2xl font-bold uppercase leading-tight">{focus.title}</h3>
      {focus.how && <p className="mt-2 line-clamp-2 text-[15px] text-muted">{focus.how}</p>}
      <div className="mt-3">
        <FocusBadges focus={focus} />
      </div>
    </div>
  );
  return href ? (
    <Link href={href} className="block transition hover:brightness-110">
      {content}
    </Link>
  ) : (
    content
  );
}

export function FocusRow({ focus, href, label }: { focus: Focus; href: string; label?: string }) {
  return (
    <Link
      href={href}
      className="flex items-center gap-3 rounded-2xl border border-line bg-surface px-4 py-3.5 transition hover:border-line-strong hover:bg-surface-2"
    >
      <div className="min-w-0 flex-1">
        {label && <p className="text-[11px] font-semibold uppercase tracking-wider text-faint">{label}</p>}
        <p className="font-semibold leading-snug">{focus.title}</p>
        <div className="mt-1.5">
          <FocusBadges focus={focus} />
        </div>
      </div>
      <ChevronRight className="text-faint" />
    </Link>
  );
}

export function ApproachDot({ approach, className }: { approach: Approach; className?: string }) {
  const color = { strength: "bg-lime", opportunity: "bg-sky", limitation: "bg-amber" }[approach];
  return <span aria-hidden className={cx("inline-block h-2 w-2 rounded-full", color, className)} />;
}
