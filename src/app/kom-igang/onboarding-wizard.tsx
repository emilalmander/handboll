"use client";

import { scrollPageToTop } from "@/components/view-switcher";
import { useActionForm } from "@/components/use-action-form";
import { useRef, useState } from "react";
import { HandednessPicker, PositionsPicker } from "@/components/positions-picker";
import { SubmitButton } from "@/components/submit-button";
import { Button, FieldError, FormMessage, Input, Label, Select, cx } from "@/components/ui";
import { saveProfile } from "@/lib/actions/profile";
import { ATTACK_POSITIONS, DEFENSE_POSITIONS } from "@/lib/positions";

type Defaults = {
  display_name: string;
  birth_year: number | null;
  handedness: string | null;
  attack_positions: string[];
  attack_primary: string | null;
  defense_positions: string[];
  defense_primary: string | null;
};

const STEPS = ["Om dig", "Anfall", "Försvar", "Klart"];

export function OnboardingWizard({ defaults }: { defaults: Defaults }) {
  const [state, onSubmit, pending] = useActionForm(saveProfile, {});
  const [step, setStep] = useState(0);
  const formRef = useRef<HTMLFormElement>(null);
  const [stepError, setStepError] = useState<string | null>(null);
  const year = new Date().getFullYear();

  function next() {
    const form = formRef.current;
    if (!form) return;
    const data = new FormData(form);
    if (step === 0 && !String(data.get("display_name") ?? "").trim()) {
      setStepError("Skriv ditt namn eller smeknamn.");
      return;
    }
    if (step === 1 && data.getAll("attack_positions").length === 0) {
      setStepError("Välj minst en position i anfall.");
      return;
    }
    if (step === 2 && data.getAll("defense_positions").length === 0) {
      setStepError("Välj minst en position i försvar.");
      return;
    }
    setStepError(null);
    setStep((s) => Math.min(s + 1, STEPS.length - 1));
    scrollPageToTop();
  }

  return (
    <form
      ref={formRef}
      onSubmit={onSubmit}
      noValidate
      onKeyDown={(e) => {
        if (e.key === "Enter" && step < 3 && (e.target as HTMLElement).tagName === "INPUT") {
          e.preventDefault();
          next();
        }
      }}
    >
      <input type="hidden" name="onboarding" value="1" />

      <ol className="mb-8 grid grid-cols-4 gap-1.5" aria-label="Steg">
        {STEPS.map((label, i) => (
          <li key={label} className="text-center">
            <div className={cx("h-1.5 rounded-full", i <= step ? "bg-lime" : "bg-surface-3")} />
            <span className={cx("mt-1.5 block text-[11px] font-semibold", i === step ? "text-text" : "text-faint")}>
              {label}
            </span>
          </li>
        ))}
      </ol>

      {/* Steg 1 */}
      <section hidden={step !== 0} className="grid gap-6">
        <div>
          <h1 className="font-display text-4xl font-extrabold uppercase leading-none">Välkommen!</h1>
          <p className="mt-2 text-muted">Några snabba frågor så att GAMEPLAN kan anpassas efter dig.</p>
        </div>
        <div>
          <Label htmlFor="display_name">Vad heter du?</Label>
          <Input id="display_name" name="display_name" defaultValue={defaults.display_name} maxLength={60} />
          <FieldError>{state.fieldErrors?.display_name}</FieldError>
        </div>
        <div>
          <Label htmlFor="birth_year" hint="Frivilligt. Vi sparar bara året.">
            Födelseår
          </Label>
          <Select id="birth_year" name="birth_year" defaultValue={defaults.birth_year ?? ""}>
            <option value="">Vill inte ange</option>
            {Array.from({ length: 45 }, (_, i) => year - 10 - i).map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </Select>
        </div>
        <div>
          <Label hint="Spelhanden påverkar vilka situationer som är relevanta, till exempel för högernior.">
            Spelhand
          </Label>
          <HandednessPicker defaultValue={defaults.handedness} />
        </div>
      </section>

      {/* Steg 2 */}
      <section hidden={step !== 1} className="grid gap-6">
        <div>
          <h1 className="font-display text-4xl font-extrabold uppercase leading-none">Anfall</h1>
          <p className="mt-2 text-muted">Vilka positioner spelar du i anfall? Välj gärna flera.</p>
        </div>
        <PositionsPicker
          name="attack"
          options={ATTACK_POSITIONS}
          defaultSelected={defaults.attack_positions}
          defaultPrimary={defaults.attack_primary}
        />
        <FieldError>{state.fieldErrors?.attack_positions}</FieldError>
      </section>

      {/* Steg 3 */}
      <section hidden={step !== 2} className="grid gap-6">
        <div>
          <h1 className="font-display text-4xl font-extrabold uppercase leading-none">Försvar</h1>
          <p className="mt-2 text-muted">
            Positionerna i försvar är helt oberoende av anfallet. Du kan vara nia i anfall och 3:a i försvar.
          </p>
        </div>
        <PositionsPicker
          name="defense"
          options={DEFENSE_POSITIONS}
          defaultSelected={defaults.defense_positions}
          defaultPrimary={defaults.defense_primary}
        />
        <FieldError>{state.fieldErrors?.defense_positions}</FieldError>
      </section>

      {/* Steg 4 */}
      <section hidden={step !== 3} className="grid gap-6">
        <div>
          <h1 className="font-display text-4xl font-extrabold uppercase leading-none">Det här är din plan</h1>
          <p className="mt-3 text-muted">
            GAMEPLAN är ditt verktyg. Du bestämmer vad du vill utveckla – och allt du skriver är privat.
          </p>
        </div>
        <ul className="grid gap-3">
          {[
            ["Spelidentitet", "Vilken spelare vill du vara? Fyll i den i små steg, när du vill."],
            ["Fokusområden", "Ett huvudfokus och upp till tre kompletterande."],
            ["Träning och match", "Hitta något att utveckla varje gång – även när träningen handlar om annat."],
          ].map(([title, text]) => (
            <li key={title} className="rounded-2xl border border-line bg-surface p-4">
              <p className="font-semibold">{title}</p>
              <p className="text-sm text-muted">{text}</p>
            </li>
          ))}
        </ul>
        <FormMessage error={state.error} />
        <div className="grid gap-3">
          <SubmitButton pending={pending} size="lg" name="next" value="/plan/identitet" pendingText="Sparar…">
            Börja med min spelidentitet
          </SubmitButton>
          <SubmitButton pending={pending} size="lg" variant="secondary" name="next" value="/hem" pendingText="Sparar…">
            Gå till startsidan
          </SubmitButton>
        </div>
      </section>

      {stepError && <p className="mt-4 text-sm text-danger" role="alert">{stepError}</p>}

      {step < 3 && (
        <div className="mt-8 flex gap-3">
          {step > 0 && (
            <Button type="button" variant="secondary" size="lg" onClick={() => setStep((s) => s - 1)}>
              Tillbaka
            </Button>
          )}
          <Button type="button" size="lg" className="flex-1" onClick={next}>
            Fortsätt
          </Button>
        </div>
      )}
    </form>
  );
}
