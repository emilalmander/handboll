"use client";

import { useState } from "react";
import { SubmitButton } from "@/components/submit-button";
import { useActionForm } from "@/components/use-action-form";
import { ButtonLink, FieldError, FormMessage, Input, Label, Textarea, cx } from "@/components/ui";
import { saveTeammate } from "@/lib/actions/samarbeten";
import { ATTACK_POSITIONS } from "@/lib/positions";

type Defaults = {
  id?: string;
  shirt_number?: number | null;
  name?: string | null;
  position?: string | null;
  handedness?: string | null;
  role?: string | null;
};

/** Valknappar som skickar ett värde via ett dolt fält. Tryck igen för att avmarkera. */
function Chips({
  name,
  value,
  onChange,
  options,
  allowEmpty = true,
}: {
  name: string;
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
  allowEmpty?: boolean;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      <input type="hidden" name={name} value={value} />
      {options.map((o) => {
        const on = value === o.value;
        return (
          <button
            key={o.value}
            type="button"
            aria-pressed={on}
            onClick={() => onChange(on && allowEmpty ? "" : o.value)}
            className={cx(
              "h-11 min-w-11 rounded-2xl border px-3.5 text-sm font-semibold transition",
              on ? "btn-lime border-lime" : "btn-glass !border-line text-muted hover:text-text",
            )}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

export function TeammateForm({ defaults = {} }: { defaults?: Defaults }) {
  const [state, onSubmit, pending] = useActionForm(saveTeammate, {});
  const [position, setPosition] = useState(defaults.position ?? "");
  const [hand, setHand] = useState(defaults.handedness ?? "");
  const [initial, setInitial] = useState("testing");
  const editing = Boolean(defaults.id);

  return (
    <form onSubmit={onSubmit} className="grid gap-6" noValidate>
      {editing && <input type="hidden" name="id" value={defaults.id} />}

      <div className="grid grid-cols-[110px_1fr] gap-3">
        <div>
          <Label htmlFor="shirt_number">Nummer</Label>
          <Input
            id="shirt_number"
            name="shirt_number"
            inputMode="numeric"
            pattern="[0-9]*"
            maxLength={2}
            placeholder="6"
            defaultValue={defaults.shirt_number ?? ""}
          />
        </div>
        <div>
          <Label htmlFor="name">Namn</Label>
          <Input id="name" name="name" maxLength={40} placeholder="Förnamn räcker" defaultValue={defaults.name ?? ""} />
        </div>
      </div>
      <FieldError>{state.fieldErrors?.shirt_number ?? state.fieldErrors?.name}</FieldError>

      <div>
        <Label hint="Frivilligt.">Position i anfall</Label>
        <Chips
          name="position"
          value={position}
          onChange={setPosition}
          options={ATTACK_POSITIONS.map((p) => ({ value: p.code, label: p.short }))}
        />
      </div>

      <div>
        <Label hint="Frivilligt.">Spelhand</Label>
        <Chips
          name="handedness"
          value={hand}
          onChange={setHand}
          options={[
            { value: "right", label: "Högerhänt" },
            { value: "left", label: "Vänsterhänt" },
          ]}
        />
      </div>

      <div>
        <Label htmlFor="role" hint="Vad utmärker spelaren? T.ex. genombrottsspelare, skytt, snabb i kontringar.">
          Typ av spelare
        </Label>
        <Input id="role" name="role" maxLength={80} defaultValue={defaults.role ?? ""} />
        <FieldError>{state.fieldErrors?.role}</FieldError>
      </div>

      {!editing && (
        <div className="grid gap-3">
          <div>
            <Label
              htmlFor="plays"
              hint="Ett per rad – du kan klistra in en lista. Du kan också lägga till fler senare."
            >
              Samarbeten med den här spelaren
            </Label>
            <Textarea id="plays" name="plays" rows={4} placeholder={"Wanne\nAranäs\nHjarup"} />
          </div>
          <div>
            <p className="mb-2 text-sm text-muted">Hur långt har ni kommit med dem?</p>
            <Chips
              name="initial_status"
              value={initial}
              onChange={setInitial}
              allowEmpty={false}
              options={[
                { value: "testing", label: "Vi testar dem" },
                { value: "works", label: "De funkar redan" },
              ]}
            />
          </div>
        </div>
      )}

      <p className="text-sm text-faint">
        Det du skriver här syns bara för dig. Nummer eller förnamn räcker för att du ska känna igen medspelaren.
      </p>

      <FormMessage error={state.error} />
      <div className="grid grid-cols-2 gap-2">
        <SubmitButton pending={pending} size="lg">
          {editing ? "Spara" : "Lägg till"}
        </SubmitButton>
        <ButtonLink href={editing ? `/samarbeten/${defaults.id}` : "/samarbeten"} variant="secondary" size="lg">
          Avbryt
        </ButtonLink>
      </div>
    </form>
  );
}
