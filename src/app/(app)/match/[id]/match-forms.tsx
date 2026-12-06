"use client";

import { useActionForm } from "@/components/use-action-form";
import { useEffect, useRef, useState } from "react";
import { SubmitButton } from "@/components/submit-button";
import { FieldError, FormMessage, Label, Textarea, cx } from "@/components/ui";
import { addMatchNote, updateMatchFocus } from "@/lib/actions/activity";

export function MatchFocusForm({
  matchId,
  focusOptions,
  focusAreaId,
  myFocus,
}: {
  matchId: string;
  focusOptions: { id: string; title: string }[];
  focusAreaId: string | null;
  myFocus: string | null;
}) {
  const [state, onSubmit, pending] = useActionForm(updateMatchFocus, {});
  const [linked, setLinked] = useState(focusAreaId ?? "");
  // Man skriver sitt fokus direkt. Fokusområdena är bara snabbval att koppla till.
  return (
    <form onSubmit={onSubmit} className="grid gap-4">
      <input type="hidden" name="id" value={matchId} />
      <input type="hidden" name="focus_area_id" value={linked} />
      <div>
        <Label htmlFor="my_focus">Mitt fokus i matchen</Label>
        <Textarea
          id="my_focus"
          name="my_focus"
          rows={3}
          defaultValue={myFocus ?? ""}
          placeholder="Vad vill du fokusera på i matchen?"
        />
      </div>
      {focusOptions.length > 0 && (
        <fieldset>
          <legend className="mb-2 text-[15px] font-semibold">
            Koppla till fokusområde
            <span className="ml-1.5 text-xs font-normal text-faint">frivilligt</span>
          </legend>
          <div className="flex flex-wrap gap-2">
            {focusOptions.map((f) => {
              const on = linked === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setLinked(on ? "" : f.id)}
                  className={cx(
                    "max-w-full truncate rounded-full border px-4 py-2 text-sm font-semibold transition",
                    on ? "border-lime bg-lime text-lime-ink" : "border-line bg-surface-2 text-muted hover:text-text",
                  )}
                >
                  {f.title}
                </button>
              );
            })}
          </div>
        </fieldset>
      )}
      <FormMessage error={state.error} success={state.message} />
      <SubmitButton pending={pending} variant="secondary" size="sm" className="justify-self-start">
        Spara fokus
      </SubmitButton>
    </form>
  );
}

export function NoteAdder({
  matchId,
  category,
  plays,
  startOpen,
}: {
  matchId: string;
  category: string;
  plays: { id: string; title: string }[];
  startOpen: boolean;
}) {
  const [open, setOpen] = useState(startOpen);
  const [state, onSubmit, pending] = useActionForm(addMatchNote, {});
  const formRef = useRef<HTMLFormElement>(null);
  const isPlay = category === "our_plays";

  useEffect(() => {
    if (state.ok) formRef.current?.reset();
  }, [state]);

  // Finns det redan anteckningar ligger formuläret bakom en liten knapp.
  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="justify-self-start rounded-xl px-1 text-sm font-semibold text-muted hover:text-text"
      >
        + {isPlay ? "Spelstart" : "Anteckning"}
      </button>
    );
  }

  return (
    <form ref={formRef} onSubmit={onSubmit} className="grid gap-2">
      <input type="hidden" name="match_id" value={matchId} />
      <input type="hidden" name="category" value={category} />
      {isPlay && (
        <>
          <input
            name="title"
            maxLength={80}
            placeholder="Spelstartens namn, t.ex. ”Blå”"
            aria-label="Spelstartens namn"
            autoFocus={!startOpen}
            data-required
            className="h-11 w-full rounded-2xl border border-line bg-surface-2 px-4 placeholder:text-faint focus:border-ember focus:outline-none"
          />
          <FieldError>{state.fieldErrors?.title}</FieldError>
        </>
      )}
      <textarea
        name="content"
        rows={2}
        maxLength={2000}
        placeholder={isPlay ? "Vad ska den skapa? Vad är din roll?" : "Skriv en anteckning…"}
        aria-label="Anteckning"
        autoFocus={!startOpen && !isPlay}
        data-required={!isPlay || undefined}
        className="w-full rounded-2xl border border-line bg-surface-2 px-4 py-2.5 placeholder:text-faint focus:border-ember focus:outline-none"
      />
      <FieldError>{state.fieldErrors?.content}</FieldError>
      <div className="flex flex-wrap items-center gap-2">
        {!isPlay && plays.length > 0 && (
          <select
            name="linked_note_id"
            defaultValue=""
            aria-label="Koppla till spelstart"
            className="h-9 rounded-xl border border-line bg-surface-2 px-2 text-sm text-muted"
          >
            <option value="">Koppla till spelstart…</option>
            {plays.map((p) => (
              <option key={p.id} value={p.id}>
                {p.title}
              </option>
            ))}
          </select>
        )}
        <SubmitButton pending={pending} size="sm" variant="secondary" pendingText="Lägger till…" className="ml-auto">
          Lägg till
        </SubmitButton>
      </div>
      {state.error && <p className="text-sm text-danger">{state.error}</p>}
    </form>
  );
}
