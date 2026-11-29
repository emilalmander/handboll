"use client";

import { useActionForm } from "@/components/use-action-form";
import { useMemo, useState } from "react";
import { SubmitButton } from "@/components/submit-button";
import { FormMessage, Textarea, buttonClass, cx } from "@/components/ui";
import { startTraining } from "@/lib/actions/activity";
import { TRAINING_CONTENT } from "@/lib/labels";

export type PickOption = {
  key: string;
  group: "week" | "focus" | "play" | "situation" | "always";
  title: string;
  subtitle?: string;
  area?: string;
  categorySide?: "attack" | "defense" | "general";
  category?: string;
  transition?: boolean;
  physical?: boolean;
  focus_area_id?: string | null;
  situation_slug?: string | null;
  custom_situation_id?: string | null;
  teammate_play_id?: string | null;
  how?: string | null;
};

const GROUP_LABEL: Record<PickOption["group"], string> = {
  week: "Veckans fokus",
  focus: "Dina fokusområden",
  play: "Samarbeten",
  situation: "Förslag",
  always: "Alltid möjligt",
};

// Långa listor visar de första tre – resten bakom "Visa fler".
const SHOW = 3;

function matches(o: PickOption, tags: string[]): boolean {
  if (tags.length === 0 || tags.includes("other") || tags.includes("game")) return true;
  if (tags.includes("defense") && (o.area === "defense" || o.categorySide === "defense")) return true;
  if (tags.includes("attack") && (o.area === "attack" || o.categorySide === "attack")) return true;
  if (tags.includes("transition") && o.transition) return true;
  if (tags.includes("physical") && (o.area === "physical" || o.physical)) return true;
  if (o.area === "collaboration" || o.area === "mental") return true;
  return false;
}

export function TrainingPicker({ options }: { options: PickOption[] }) {
  const [state, onSubmit, pending] = useActionForm(startTraining, {});
  const [tags, setTags] = useState<string[]>([]);
  const [chosen, setChosen] = useState<PickOption | null>(null);
  const [own, setOwn] = useState("");
  const [intention, setIntention] = useState("");
  const [expanded, setExpanded] = useState<string[]>([]);

  const grouped = useMemo(() => {
    const groups: { group: PickOption["group"]; items: PickOption[] }[] = [];
    for (const g of ["week", "focus", "play", "situation", "always"] as const) {
      let items = options.filter((o) => o.group === g);
      if (g === "focus" || g === "week") {
        // Visa alla, men sortera det som passar dagens innehåll först.
        items = [...items].sort((a, b) => Number(matches(b, tags)) - Number(matches(a, tags)));
      } else if (g === "play") {
        // Samarbeten hör till anfallet – visa några, de som testas först.
        items = items.filter((o) => matches(o, tags)).slice(0, 6);
      } else if (g === "situation") {
        // Sprid förslagen över olika kategorier.
        const fitting = items.filter((o) => matches(o, tags));
        const picked: PickOption[] = [];
        const usedCategories = new Set<string>();
        for (const o of fitting) {
          if (picked.length >= 4) break;
          if (!usedCategories.has(o.category ?? "")) {
            usedCategories.add(o.category ?? "");
            picked.push(o);
          }
        }
        for (const o of fitting) {
          if (picked.length >= 4) break;
          if (!picked.includes(o)) picked.push(o);
        }
        items = picked;
      }
      if (items.length) groups.push({ group: g, items });
    }
    return groups;
  }, [options, tags]);

  function choose(o: PickOption) {
    setChosen(o);
    setIntention(o.how ?? "");
  }

  function toggleTag(t: string) {
    setTags((prev) => (prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]));
  }

  if (chosen) {
    return (
      <form onSubmit={onSubmit} className="grid gap-5">
        {tags.map((t) => (
          <input key={t} type="hidden" name="content_tags" value={t} />
        ))}
        <input type="hidden" name="focus_title" value={chosen.title} />
        <input type="hidden" name="focus_area_id" value={chosen.focus_area_id ?? ""} />
        <input type="hidden" name="situation_slug" value={chosen.situation_slug ?? ""} />
        <input type="hidden" name="custom_situation_id" value={chosen.custom_situation_id ?? ""} />
        <input type="hidden" name="teammate_play_id" value={chosen.teammate_play_id ?? ""} />

        <div className="glass rounded-[var(--radius-card)] border !border-lime/40 !bg-lime-soft p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-lime">Mitt fokus idag</p>
          <p className="mt-1 font-display text-2xl font-bold uppercase leading-tight">{chosen.title}</p>
        </div>
        <div>
          <label htmlFor="intention" className="mb-1.5 block text-[15px] font-semibold">
            Hur vill du agera idag?
          </label>
          <Textarea
            id="intention"
            name="intention"
            rows={3}
            value={intention}
            onChange={(e) => setIntention(e.target.value)}
            placeholder="När … ska jag …"
          />
        </div>
        <FormMessage error={state.error} />
        <div className="grid grid-cols-2 gap-2">
          <SubmitButton pending={pending} size="lg" pendingText="Startar…">
            Kör!
          </SubmitButton>
          <button type="button" onClick={() => setChosen(null)} className={buttonClass("secondary", "lg")}>
            Avbryt
          </button>
        </div>
      </form>
    );
  }

  return (
    <div className="grid gap-7">
      <section>
        <h2 className="mb-2 text-xs font-semibold uppercase tracking-wider text-faint">Vad tränar ni idag?</h2>
        <div className="flex flex-wrap gap-2">
          {Object.entries(TRAINING_CONTENT).map(([key, label]) => {
            const on = tags.includes(key);
            return (
              <button
                key={key}
                type="button"
                aria-pressed={on}
                onClick={() => toggleTag(key)}
                className={cx(
                  "rounded-full border px-3.5 py-1.5 text-sm font-semibold transition",
                  on ? "btn-lime border-lime" : "btn-glass !border-line text-muted hover:text-text",
                )}
              >
                {label}
              </button>
            );
          })}
        </div>
      </section>

      {grouped.map(({ group, items }) => {
        const open = expanded.includes(group);
        const shown = open ? items : items.slice(0, SHOW);
        const more = items.length - shown.length;
        return (
          <section key={group}>
            <h2 className="mb-2 text-xs font-semibold uppercase tracking-wider text-faint">{GROUP_LABEL[group]}</h2>
            {group === "always" ? (
              <div className="flex flex-wrap gap-2">
                {shown.map((o) => (
                  <button
                    key={o.key}
                    type="button"
                    onClick={() => choose(o)}
                    className="btn-glass rounded-full border !border-line px-3.5 py-2 text-sm font-semibold transition hover:!border-lime/60"
                  >
                    {o.title}
                  </button>
                ))}
                {more > 0 && (
                  <button
                    type="button"
                    onClick={() => setExpanded((e) => [...e, group])}
                    className="rounded-full px-3 py-2 text-sm font-semibold text-muted hover:text-text"
                  >
                    +{more} till
                  </button>
                )}
              </div>
            ) : (
              <>
                <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                  {shown.map((o) => {
                    const fits = tags.length > 0 && matches(o, tags);
                    return (
                      <li key={o.key}>
                        <button
                          type="button"
                          onClick={() => choose(o)}
                          className="glass flex h-full w-full items-center gap-3 rounded-2xl border px-4 py-3 text-left transition hover:-translate-y-px hover:!border-lime/60"
                        >
                          <span className="min-w-0 flex-1">
                            {o.subtitle && <span className="block text-[11px] font-semibold uppercase tracking-wider text-faint">{o.subtitle}</span>}
                            <span className="block font-semibold leading-snug">{o.title}</span>
                          </span>
                          {fits && (
                            <span className="shrink-0 rounded-full bg-lime-soft px-2 py-0.5 text-[11px] font-semibold text-lime">
                              Passar idag
                            </span>
                          )}
                        </button>
                      </li>
                    );
                  })}
                </ul>
                {more > 0 && (
                  <button
                    type="button"
                    onClick={() => setExpanded((e) => [...e, group])}
                    className="mt-2 text-sm font-semibold text-muted hover:text-text"
                  >
                    Visa {more} till
                  </button>
                )}
              </>
            )}
          </section>
        );
      })}

      <section>
        <h2 className="mb-2 text-xs font-semibold uppercase tracking-wider text-faint">Något annat</h2>
        <div className="flex gap-2">
          <input
            value={own}
            onChange={(e) => setOwn(e.target.value)}
            maxLength={160}
            placeholder="Skriv ett eget fokus för idag…"
            aria-label="Eget fokus för idag"
            className="h-12 min-w-0 flex-1 rounded-2xl border border-line bg-surface-2 px-4 placeholder:text-faint focus:border-lime focus:outline-none"
          />
          <button
            type="button"
            disabled={!own.trim()}
            onClick={() => choose({ key: "own", group: "always", title: own.trim() })}
            className="h-12 shrink-0 rounded-2xl bg-lime px-4 text-sm font-semibold text-lime-ink disabled:opacity-40"
          >
            Välj
          </button>
        </div>
      </section>
    </div>
  );
}
