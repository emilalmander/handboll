"use client";

import { useEffect, useRef, useState } from "react";
import { SubmitButton } from "@/components/submit-button";
import { useActionForm } from "@/components/use-action-form";
import { FieldError, FormMessage, Input, Label, Textarea, cx } from "@/components/ui";
import { addPlays } from "@/lib/actions/samarbeten";

export function AddPlayForm({ teammateId }: { teammateId: string }) {
  const [state, onSubmit, pending] = useActionForm(addPlays, {});
  const [status, setStatus] = useState<"testing" | "works">("testing");
  const formRef = useRef<HTMLFormElement>(null);

  // Töm fälten när samarbetet är sparat, så att nästa kan skrivas direkt.
  useEffect(() => {
    if (state.ok) formRef.current?.reset();
  }, [state]);

  return (
    <form ref={formRef} onSubmit={onSubmit} className="grid gap-4" noValidate>
      <input type="hidden" name="teammate_id" value={teammateId} />
      <input type="hidden" name="status" value={status} />
      <div>
        <Label htmlFor="names" hint="Flera på en gång? Skriv med komma emellan: Wanne, Aranäs.">
          Vad heter samarbetet?
        </Label>
        <Input id="names" name="names" maxLength={400} placeholder="T.ex. Wanne" autoComplete="off" data-required />
        <FieldError>{state.fieldErrors?.names}</FieldError>
      </div>
      <div>
        <Label htmlFor="note" hint="Frivilligt. Vad gör du? Vad är signalen?">
          Anteckning
        </Label>
        <Textarea id="note" name="note" rows={2} />
      </div>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Status">
        {(
          [
            ["testing", "Vi ska testa det"],
            ["works", "Det funkar redan"],
          ] as const
        ).map(([value, label]) => (
          <button
            key={value}
            type="button"
            aria-pressed={status === value}
            onClick={() => setStatus(value)}
            className={cx(
              "h-10 rounded-2xl border px-3.5 text-sm font-semibold transition",
              status === value ? "btn-lime border-lime" : "btn-glass !border-line text-muted hover:text-text",
            )}
          >
            {label}
          </button>
        ))}
      </div>
      <FormMessage error={state.error} success={state.ok ? state.message : null} />
      <SubmitButton pending={pending} pendingText="Lägger till…" className="justify-self-start">
        Lägg till samarbete
      </SubmitButton>
    </form>
  );
}
