"use client";

import { useState } from "react";
import { cx } from "./ui";

type Option = { code: string; label: string; hint?: string };

/**
 * Välj en eller flera positioner och markera en som primär.
 * Skickar `${name}_positions` (flera) och `${name}_primary` i formuläret.
 */
export function PositionsPicker({
  name,
  options,
  defaultSelected = [],
  defaultPrimary = null,
}: {
  name: "attack" | "defense";
  options: readonly Option[];
  defaultSelected?: string[];
  defaultPrimary?: string | null;
}) {
  const [selected, setSelected] = useState<string[]>(defaultSelected);
  const [primary, setPrimary] = useState<string | null>(defaultPrimary ?? defaultSelected[0] ?? null);

  function toggle(code: string) {
    setSelected((prev) => {
      const next = prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code];
      if (!next.includes(primary ?? "")) setPrimary(next[0] ?? null);
      if (next.length === 1) setPrimary(next[0]);
      return next;
    });
  }

  return (
    <div>
      <ul className="grid gap-2">
        {options.map((o) => {
          const isSelected = selected.includes(o.code);
          const isPrimary = isSelected && primary === o.code;
          return (
            <li key={o.code} className="flex items-stretch gap-2">
              <button
                type="button"
                onClick={() => toggle(o.code)}
                aria-pressed={isSelected}
                className={cx(
                  "flex flex-1 items-center gap-3 rounded-2xl border px-4 py-3 text-left transition",
                  isSelected ? "border-lime bg-lime-soft" : "border-line bg-surface-2 hover:border-line-strong",
                )}
              >
                <span
                  className={cx(
                    "grid h-6 w-6 shrink-0 place-items-center rounded-md border text-xs font-bold",
                    isSelected ? "border-lime bg-lime text-lime-ink" : "border-line-strong",
                  )}
                  aria-hidden
                >
                  {isSelected ? "✓" : ""}
                </span>
                <span className="min-w-0">
                  <span className="block font-semibold">{o.label}</span>
                  {o.hint && <span className="block text-sm text-muted">{o.hint}</span>}
                </span>
              </button>
              {isSelected && selected.length > 1 && (
                <button
                  type="button"
                  onClick={() => setPrimary(o.code)}
                  aria-pressed={isPrimary}
                  className={cx(
                    "w-24 shrink-0 rounded-2xl border px-2 text-xs font-semibold transition",
                    isPrimary ? "border-lime bg-lime text-lime-ink" : "border-line text-muted hover:text-text",
                  )}
                >
                  {isPrimary ? "Primär" : "Sekundär"}
                </button>
              )}
            </li>
          );
        })}
      </ul>
      {selected.map((code) => (
        <input key={code} type="hidden" name={`${name}_positions`} value={code} />
      ))}
      {primary && <input type="hidden" name={`${name}_primary`} value={primary} />}
      {selected.length > 1 && (
        <p className="mt-2 text-sm text-muted">Tryck på Primär/Sekundär för att välja din huvudposition.</p>
      )}
    </div>
  );
}

export function HandednessPicker({ defaultValue }: { defaultValue?: string | null }) {
  const [value, setValue] = useState(defaultValue ?? "");
  return (
    <div className="grid grid-cols-2 gap-2">
      {[
        { v: "right", label: "Högerhänt" },
        { v: "left", label: "Vänsterhänt" },
      ].map((o) => (
        <button
          key={o.v}
          type="button"
          aria-pressed={value === o.v}
          onClick={() => setValue(o.v)}
          className={cx(
            "h-14 rounded-2xl border font-semibold transition",
            value === o.v ? "border-lime bg-lime-soft text-lime" : "border-line bg-surface-2 hover:border-line-strong",
          )}
        >
          {o.label}
        </button>
      ))}
      <input type="hidden" name="handedness" value={value} />
    </div>
  );
}
