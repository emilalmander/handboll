"use client";

import { useActionForm } from "@/components/use-action-form";
import { useState } from "react";
import { ReflectiveTextarea } from "@/components/reflective-textarea";
import { SubmitButton } from "@/components/submit-button";
import { FieldError, FormMessage, cx } from "@/components/ui";
import { finishTraining } from "@/lib/actions/activity";

const OPTIONS = [
  { v: "yes", label: "Ja", hint: "Jag fick arbeta med det" },
  { v: "partly", label: "Delvis", hint: "Några tillfällen" },
  { v: "no", label: "Inte riktigt", hint: "Det uppstod inte" },
] as const;

export function FinishForm({
  id,
  outcome,
  reflection,
  intention,
}: {
  id: string;
  outcome: string | null;
  reflection: string | null;
  intention: string | null;
}) {
  const [state, onSubmit, pending] = useActionForm(finishTraining, {});
  const [value, setValue] = useState(outcome ?? "");
  return (
    <form onSubmit={onSubmit} className="grid gap-5">
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="intention" value={intention ?? ""} />
      <input type="hidden" name="outcome" value={value} />
      <fieldset>
        <legend className="mb-2 text-[15px] font-semibold">Fick du arbeta med ditt fokus?</legend>
        <div className="grid grid-cols-3 gap-2">
          {OPTIONS.map((o) => (
            <button
              key={o.v}
              type="button"
              aria-pressed={value === o.v}
              onClick={() => setValue(o.v)}
              className={cx(
                "rounded-2xl border px-2 py-3 text-center transition",
                value === o.v ? "border-lime bg-lime-soft" : "border-line bg-surface-2 hover:border-line-strong",
              )}
            >
              <span className="block font-semibold">{o.label}</span>
              <span className="block text-[11px] leading-tight text-muted">{o.hint}</span>
            </button>
          ))}
        </div>
        <FieldError>{state.fieldErrors?.outcome}</FieldError>
      </fieldset>
      <ReflectiveTextarea
        name="reflection"
        prompt="training-reflection"
        label="Vad märkte du?"
        hint="Frivilligt. Svara kort, utveckla eller hoppa över."
        defaultValue={reflection}
        rows={3}
      />
      <FormMessage error={state.error} />
      <SubmitButton pending={pending} size="lg">Spara</SubmitButton>
    </form>
  );
}
