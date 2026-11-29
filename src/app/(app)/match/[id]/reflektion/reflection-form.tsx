"use client";

import { useActionForm } from "@/components/use-action-form";
import { useState } from "react";
import { ReflectiveTextarea } from "@/components/reflective-textarea";
import { SubmitButton } from "@/components/submit-button";
import { ButtonLink, FormMessage, cx } from "@/components/ui";
import { saveMatchReflection } from "@/lib/actions/activity";

type Defaults = {
  did_well: string | null;
  unsolved: string | null;
  opponent_insight: string | null;
  take_forward: string | null;
  focus_outcome: string | null;
};

const QUESTIONS = [
  { name: "did_well", label: "Vad gjorde jag bra?" },
  { name: "unsolved", label: "Vilken situation lyckades jag inte lösa som jag ville?" },
  { name: "opponent_insight", label: "Vad upptäckte jag om motståndaren?" },
  { name: "take_forward", label: "Vad vill jag ta med mig till nästa match?" },
] as const;

export function ReflectionForm({
  matchId,
  focus,
  defaults,
}: {
  matchId: string;
  focus: { id: string; title: string } | null;
  defaults: Defaults | null;
}) {
  const [state, onSubmit, pending] = useActionForm(saveMatchReflection, {});
  const [outcome, setOutcome] = useState(defaults?.focus_outcome ?? "");

  return (
    <form onSubmit={onSubmit} className="grid gap-6">
      <input type="hidden" name="match_id" value={matchId} />
      {focus && <input type="hidden" name="focus_area_id" value={focus.id} />}
      <input type="hidden" name="focus_outcome" value={outcome} />

      {QUESTIONS.map((q) => (
        <ReflectiveTextarea
          key={q.name}
          name={q.name}
          prompt="match-reflection"
          label={q.label}
          defaultValue={defaults?.[q.name]}
          rows={3}
        />
      ))}

      {focus && (
        <fieldset>
          <legend className="mb-2 text-[15px] font-semibold">
            Fick du arbeta med ditt fokus <span className="text-ember">”{focus.title}”</span>?
          </legend>
          <div className="grid grid-cols-3 gap-2">
            {[
              ["yes", "Ja"],
              ["partly", "Delvis"],
              ["no", "Inte riktigt"],
            ].map(([v, label]) => (
              <button
                key={v}
                type="button"
                aria-pressed={outcome === v}
                onClick={() => setOutcome(outcome === v ? "" : v)}
                className={cx(
                  "h-12 rounded-2xl border font-semibold transition",
                  outcome === v ? "border-ember bg-ember-soft text-ember" : "border-line bg-surface-2 hover:border-line-strong",
                )}
              >
                {label}
              </button>
            ))}
          </div>
        </fieldset>
      )}

      <FormMessage error={state.error} />
      <div className="grid grid-cols-2 gap-2">
        <SubmitButton pending={pending} variant="match" size="lg">
          Spara reflektion
        </SubmitButton>
        <ButtonLink href={`/match/${matchId}`} variant="secondary" size="lg">
          Avbryt
        </ButtonLink>
      </div>
    </form>
  );
}
