/** Delade bitar för Samarbeten: tröjnummer, samarbetschips, färgförklaring och växel träning/match. */
import Link from "next/link";
import { cx } from "@/components/ui";
import { PLAY_STATUS, type PlayStatus, type TryContext } from "@/lib/samarbeten";

/** Tröjnummer som en liten "tröja". Utan nummer visas initialen. */
export function ShirtBadge({
  number,
  name,
  size = "md",
}: {
  number: number | null;
  name: string | null;
  size?: "sm" | "md" | "lg";
}) {
  const text = number !== null ? String(number) : (name ?? "?").slice(0, 1).toUpperCase();
  return (
    <span
      aria-hidden
      className={cx(
        "btn-glass grid shrink-0 place-items-center font-display font-extrabold leading-none text-lime",
        size === "lg"
          ? "h-16 w-16 rounded-[20px] text-[34px]"
          : size === "sm"
            ? "h-9 w-9 rounded-xl text-lg"
            : "h-12 w-12 rounded-2xl text-2xl",
      )}
    >
      {text}
    </span>
  );
}

const chipTone: Record<PlayStatus, string> = {
  works: "border-lime/35 bg-lime-soft text-lime",
  testing: "border-sky/35 bg-sky-soft text-sky",
  dropped: "border-line bg-surface-2 text-faint line-through",
};

export function PlayChip({ name, status }: { name: string; status: PlayStatus }) {
  return (
    <span
      title={PLAY_STATUS[status].label}
      className={cx(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[13px] font-semibold",
        chipTone[status],
      )}
    >
      {status !== "dropped" && (
        <span aria-hidden className={cx("h-1.5 w-1.5 rounded-full", status === "works" ? "bg-lime" : "bg-sky")} />
      )}
      {name}
      <span className="sr-only">({PLAY_STATUS[status].label})</span>
    </span>
  );
}

/** Förklaring av färgerna. */
export function StatusLegend() {
  return (
    <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
      <span className="inline-flex items-center gap-1.5">
        <span aria-hidden className="h-2 w-2 rounded-full bg-lime" /> Funkar
      </span>
      <span className="inline-flex items-center gap-1.5">
        <span aria-hidden className="h-2 w-2 rounded-full bg-sky" /> Testar
      </span>
    </p>
  );
}

/** Väljer om försök loggas från träning eller match (sparas i adressen). */
export function ContextToggle({ current, hrefFor }: { current: TryContext; hrefFor: (c: TryContext) => string }) {
  const items: { value: TryContext; label: string }[] = [
    { value: "training", label: "Träning" },
    { value: "match", label: "Match" },
  ];
  return (
    <nav aria-label="Var testar du?" className="glass inline-grid grid-cols-2 gap-1 rounded-2xl border p-1">
      {items.map((it) => {
        const on = it.value === current;
        return (
          <Link
            key={it.value}
            href={hrefFor(it.value)}
            replace
            scroll={false}
            aria-current={on ? "true" : undefined}
            className={cx(
              "rounded-xl px-4 py-2 text-center text-sm font-semibold transition",
              on ? (it.value === "match" ? "btn-ember" : "btn-lime") : "text-muted hover:text-text",
            )}
          >
            {it.label}
          </Link>
        );
      })}
    </nav>
  );
}
