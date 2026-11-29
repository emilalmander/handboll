"use client";

import Link from "next/link";
import { useState } from "react";
import { ReflectiveTextarea } from "@/components/reflective-textarea";
import { SubmitButton } from "@/components/submit-button";
import { Button, ButtonLink, Card, FieldError, FormMessage, SectionTitle, buttonClass, cx } from "@/components/ui";
import { useActionForm } from "@/components/use-action-form";
import { abandonTraining, finishTraining } from "@/lib/actions/activity";

const OPTIONS = [
  { v: "yes", label: "Ja", hint: "Jag fick arbeta med det" },
  { v: "partly", label: "Delvis", hint: "Några tillfällen" },
  { v: "no", label: "Inte riktigt", hint: "Det uppstod inte" },
] as const;

type Session = { id: string; outcome: string | null; reflection: string | null; intention: string | null };

/**
 * Under träningen visas bara spelarens fokus. Utvärderingen öppnas när
 * spelaren själv vill – och sidan kan alltid stängas utan att spara.
 */
export function SessionFinish({ session, startOpen = false }: { session: Session; startOpen?: boolean }) {
  const done = Boolean(session.outcome);
  const [open, setOpen] = useState(done || startOpen);

  if (!open) {
    return (
      <>
        <div className="glass sticky bottom-[calc(env(safe-area-inset-bottom)+116px)] z-30 mt-6 grid gap-2.5 rounded-[22px] border !border-line-strong p-3.5 lg:bottom-4">
          <p className="text-sm text-muted">Är träningen slut? Utvärdera nu – eller stäng och gör det senare.</p>
          <div className="grid grid-cols-2 gap-2">
            <Button
              size="lg"
              onClick={() => {
                setOpen(true);
                requestAnimationFrame(() => document.getElementById("utvardering")?.scrollIntoView({ behavior: "smooth", block: "start" }));
              }}
            >
              Utvärdera
            </Button>
            <ButtonLink href="/traning?stangd=1" variant="secondary" size="lg">
              Stäng
            </ButtonLink>
          </div>
        </div>
        <form action={abandonTraining} className="mt-4 text-center">
          <input type="hidden" name="id" value={session.id} />
          <button type="submit" className="text-sm font-semibold text-muted hover:text-text">
            Välj ett annat fokus för idag
          </button>
        </form>
      </>
    );
  }

  return (
    <div id="utvardering" className="scroll-mt-32">
      <SectionTitle>{done ? "Utvärdering" : "Efter träningen"}</SectionTitle>
      <Card>
        <FinishForm session={session} onCancel={done ? undefined : () => setOpen(false)} />
      </Card>
    </div>
  );
}

function FinishForm({ session, onCancel }: { session: Session; onCancel?: () => void }) {
  const [state, onSubmit, pending] = useActionForm(finishTraining, {});
  const [value, setValue] = useState(session.outcome ?? "");
  return (
    <form onSubmit={onSubmit} className="grid gap-5">
      <input type="hidden" name="id" value={session.id} />
      <input type="hidden" name="intention" value={session.intention ?? ""} />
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
        defaultValue={session.reflection}
        rows={3}
      />
      <FormMessage error={state.error} />
      <div className="grid grid-cols-2 gap-2">
        <SubmitButton pending={pending} size="lg">
          Spara utvärdering
        </SubmitButton>
        {onCancel ? (
          <Button type="button" variant="secondary" size="lg" onClick={onCancel}>
            Avbryt
          </Button>
        ) : (
          <Link href="/traning" className={buttonClass("secondary", "lg")}>
            Stäng
          </Link>
        )}
      </div>
    </form>
  );
}
