"use client";

import { useActionForm } from "@/components/use-action-form";
import { useEffect, useRef, useState } from "react";
import { addTrait, archiveTrait, restoreTrait } from "@/lib/actions/plan";
import { TRAIT_LABELS, type Approach } from "@/lib/labels";
import { cx } from "@/components/ui";

type Trait = { id: string; text: string };

const dot: Record<Approach, string> = { strength: "bg-lime", opportunity: "bg-sky", limitation: "bg-amber" };
const ring: Record<Approach, string> = {
  strength: "focus-within:border-lime",
  opportunity: "focus-within:border-sky",
  limitation: "focus-within:border-amber",
};

export function TraitList({ kind, traits, removed = [] }: { kind: Approach; traits: Trait[]; removed?: Trait[] }) {
  const [state, onSubmit, pending] = useActionForm(addTrait, {});
  const formRef = useRef<HTMLFormElement>(null);
  const label = TRAIT_LABELS[kind];
  // Det man nyss tog bort – visas med "Ångra" tills man lägger tillbaka eller tar bort något annat.
  const [justRemoved, setJustRemoved] = useState<Trait | null>(null);
  const older = removed.filter((t) => t.id !== justRemoved?.id && !traits.some((a) => a.id === t.id));

  useEffect(() => {
    if (state.ok) formRef.current?.reset();
  }, [state]);

  return (
    <div className="rounded-[var(--radius-card)] border border-line bg-surface p-4">
      <div className="flex items-center gap-2">
        <span aria-hidden className={cx("h-2.5 w-2.5 rounded-full", dot[kind])} />
        <h3 className="font-semibold">{label.plural}</h3>
      </div>
      <p className="mt-0.5 text-sm text-muted">{label.question}</p>

      {traits.length > 0 && (
        <ul className="mt-3 flex flex-wrap gap-2">
          {traits.map((t) => (
            <li
              key={t.id}
              className="group flex items-center gap-1 rounded-full border border-line bg-surface-2 py-1 pl-3 pr-1 text-sm"
            >
              <span>{t.text}</span>
              <form action={archiveTrait}>
                <input type="hidden" name="id" value={t.id} />
                <button
                  type="submit"
                  onClick={() => setJustRemoved(t)}
                  aria-label={`Ta bort ${t.text}`}
                  title="Flytta till historiken"
                  className="grid h-6 w-6 place-items-center rounded-full text-faint hover:bg-surface-3 hover:text-text"
                >
                  ×
                </button>
              </form>
            </li>
          ))}
        </ul>
      )}

      {justRemoved && !traits.some((t) => t.id === justRemoved.id) && (
        <form
          action={restoreTrait}
          onSubmit={() => setJustRemoved(null)}
          className="mt-3 flex items-center justify-between gap-3 rounded-2xl border border-line-strong bg-surface-2 px-3 py-2 text-sm"
          role="status"
        >
          <input type="hidden" name="id" value={justRemoved.id} />
          <span className="min-w-0 truncate text-muted">
            Borttagen: <span className="text-text">{justRemoved.text}</span>
          </span>
          <button type="submit" className="shrink-0 rounded-xl px-2.5 py-1 font-semibold text-lime hover:bg-white/5">
            Ångra
          </button>
        </form>
      )}

      <form ref={formRef} onSubmit={onSubmit} data-nudge className={cx("mt-3 flex items-center gap-2 rounded-2xl border border-line bg-surface-2 pl-3", ring[kind])}>
        <input type="hidden" name="kind" value={kind} />
        <input
          name="text"
          maxLength={300}
          placeholder={label.placeholder}
          aria-label={`Lägg till ${label.title.toLowerCase()}`}
          data-required
          className="h-11 min-w-0 flex-1 bg-transparent text-[15px] placeholder:text-faint focus:outline-none"
        />
        <button
          type="submit"
          disabled={pending}
          className="h-11 shrink-0 rounded-r-2xl px-4 text-sm font-semibold text-muted hover:text-text disabled:opacity-50"
        >
          Lägg till
        </button>
      </form>
      {state.fieldErrors?.text && <p className="mt-1.5 text-sm text-danger">{state.fieldErrors.text}</p>}

      {older.length > 0 && (
        <details className="group mt-3">
          <summary className="cursor-pointer list-none text-sm text-faint hover:text-muted">
            Borttagna ({older.length}) <span className="inline-block group-open:rotate-180">⌄</span>
          </summary>
          <ul className="mt-2 flex flex-wrap gap-2">
            {older.map((t) => (
              <li key={t.id}>
                <form action={restoreTrait}>
                  <input type="hidden" name="id" value={t.id} />
                  <button
                    type="submit"
                    title="Lägg tillbaka"
                    className="flex items-center gap-1.5 rounded-full border border-dashed border-line-strong px-3 py-1 text-sm text-muted hover:border-lime hover:text-text"
                  >
                    <span aria-hidden>↺</span> {t.text}
                  </button>
                </form>
              </li>
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}
