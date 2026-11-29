"use client";

import { useActionForm } from "@/components/use-action-form";
import Link from "next/link";
import { useRef, useState } from "react";
import { nudgeField } from "@/components/empty-field-nudge";
import { SubmitButton } from "@/components/submit-button";
import { FormMessage, Label, Textarea, cx } from "@/components/ui";
import { saveWeekPlan } from "@/lib/actions/activity";

export type PlannerOption = {
  key: string;
  title: string;
  subtitle?: string;
  focus_area_id?: string | null;
  situation_slug?: string | null;
  custom_situation_id?: string | null;
  how?: string | null;
  selected?: boolean;
};

export function WeekPlanner({
  weekStart,
  options,
  intention,
  lookBack,
  lookBackSummary,
}: {
  weekStart: string;
  options: PlannerOption[];
  intention: string | null;
  lookBack: string | null;
  lookBackSummary: string | null;
}) {
  const [state, onSubmit, pending] = useActionForm(saveWeekPlan, {});
  const [opts, setOpts] = useState(options);
  const [selected, setSelected] = useState<Set<string>>(new Set(options.filter((o) => o.selected).map((o) => o.key)));
  const [hows, setHows] = useState<Record<string, string>>(
    Object.fromEntries(options.map((o) => [o.key, o.how ?? ""])),
  );
  const [ownText, setOwnText] = useState("");
  const ownRef = useRef<HTMLInputElement>(null);
  const [intent, setIntent] = useState(intention ?? "");
  const [back, setBack] = useState(lookBack ?? "");

  function toggle(key: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }

  function addOwn() {
    const title = ownText.trim();
    if (!title) return nudgeField(ownRef.current);
    const key = `own-${Date.now()}`;
    setOpts((prev) => [...prev, { key, title, subtitle: "Eget fokus" }]);
    setSelected((prev) => new Set(prev).add(key));
    setOwnText("");
  }

  const payload = JSON.stringify({
    week_start: weekStart,
    intention: intent,
    look_back: back,
    items: opts
      .filter((o) => selected.has(o.key))
      .map((o) => ({
        focus_area_id: o.focus_area_id ?? null,
        situation_slug: o.situation_slug ?? null,
        custom_situation_id: o.custom_situation_id ?? null,
        title: o.title,
        how: hows[o.key] ?? "",
      })),
  });

  return (
    <form onSubmit={onSubmit} className="grid gap-8">
      <input type="hidden" name="payload" value={payload} />

      {lookBackSummary && (
        <details className="group rounded-[var(--radius-card)] border border-line bg-surface">
          <summary className="cursor-pointer list-none p-4">
            <span className="text-xs font-semibold uppercase tracking-wider text-faint">Förra veckan</span>
            <span className="mt-0.5 block text-sm text-muted">{lookBackSummary}</span>
            <span className="mt-1 block text-sm font-semibold text-text group-open:hidden">Titta tillbaka (frivilligt) ⌄</span>
          </summary>
          <div className="border-t border-line p-4">
            <Label htmlFor="look_back">Vad tar du med dig från förra veckan?</Label>
            <Textarea id="look_back" rows={3} value={back} onChange={(e) => setBack(e.target.value)} />
          </div>
        </details>
      )}

      <section>
        <h2 className="font-display text-xl font-bold uppercase">Vad vill du utveckla den här veckan?</h2>
        <p className="mt-1 text-sm text-muted">
          Välj ett eller flera. Det är en riktning – inte ett schema. På varje träning väljer du själv vad som passar.
        </p>
        <ul className="mt-4 grid gap-2">
          {opts.map((o) => {
            const on = selected.has(o.key);
            return (
              <li key={o.key} className={cx("rounded-2xl border transition", on ? "border-lime bg-lime-soft" : "border-line bg-surface")}>
                <button
                  type="button"
                  aria-pressed={on}
                  onClick={() => toggle(o.key)}
                  className="flex w-full items-center gap-3 px-4 py-3 text-left"
                >
                  <span
                    aria-hidden
                    className={cx(
                      "grid h-6 w-6 shrink-0 place-items-center rounded-md border text-xs font-bold",
                      on ? "border-lime bg-lime text-lime-ink" : "border-line-strong",
                    )}
                  >
                    {on ? "✓" : ""}
                  </span>
                  <span className="min-w-0">
                    {o.subtitle && <span className="block text-[11px] font-semibold uppercase tracking-wider text-faint">{o.subtitle}</span>}
                    <span className="block font-semibold">{o.title}</span>
                  </span>
                </button>
                {on && (
                  <div className="px-4 pb-4">
                    <label className="mb-1 block text-sm text-muted" htmlFor={`how-${o.key}`}>
                      Hur vill du arbeta med det den här veckan?
                    </label>
                    <Textarea
                      id={`how-${o.key}`}
                      rows={2}
                      value={hows[o.key] ?? ""}
                      onChange={(e) => setHows((h) => ({ ...h, [o.key]: e.target.value }))}
                      placeholder="T.ex. testa minst tre gånger per träning när vi kör anfall"
                    />
                  </div>
                )}
              </li>
            );
          })}
        </ul>

        <div className="mt-3 flex gap-2">
          <input
            ref={ownRef}
            value={ownText}
            onChange={(e) => setOwnText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addOwn();
              }
            }}
            maxLength={160}
            placeholder="Eget fokus för veckan…"
            aria-label="Eget fokus för veckan"
            className="h-11 min-w-0 flex-1 rounded-2xl border border-line bg-surface-2 px-4 placeholder:text-faint focus:border-lime focus:outline-none"
          />
          <button
            type="button"
            onClick={addOwn}
            className="h-11 shrink-0 rounded-2xl border border-line bg-surface-2 px-4 text-sm font-semibold hover:bg-surface-3"
          >
            Lägg till
          </button>
        </div>
        <Link href="/situationer" className="mt-3 inline-block text-sm font-semibold text-muted hover:text-text">
          Hitta inspiration i situationsbanken →
        </Link>
      </section>

      <section>
        <Label htmlFor="intention" hint="Vet du vad laget tränar på? Vad upplever du själv att du behöver?">
          Vad vill du prioritera den här veckan?
        </Label>
        <Textarea id="intention" rows={3} value={intent} onChange={(e) => setIntent(e.target.value)} />
      </section>

      <FormMessage error={state.error} />
      <SubmitButton pending={pending} size="lg">Spara veckans fokus</SubmitButton>
    </form>
  );
}
