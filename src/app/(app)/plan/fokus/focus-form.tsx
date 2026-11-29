"use client";

import { useActionForm } from "@/components/use-action-form";
import { useState } from "react";
import { ReflectiveTextarea } from "@/components/reflective-textarea";
import { SubmitButton } from "@/components/submit-button";
import { ButtonLink, FieldError, FormMessage, Input, Label, cx } from "@/components/ui";
import { createFocus } from "@/lib/actions/plan";
import { APPROACHES, APPROACH_ORDER, AREAS, AREA_ORDER, type Approach, type Area } from "@/lib/labels";

type Defaults = {
  level: "main" | "complement";
  title?: string;
  area?: Area;
  approach?: Approach | null;
  situation_slug?: string | null;
  custom_situation_id?: string | null;
};

export function FocusForm({
  defaults,
  hasMain,
  complementsFull,
  minReviewDate,
}: {
  defaults: Defaults;
  hasMain: boolean;
  complementsFull: boolean;
  minReviewDate: string;
}) {
  const [state, onSubmit, pending] = useActionForm(createFocus, {});
  const [level, setLevel] = useState(defaults.level);
  const [area, setArea] = useState<Area | "">(defaults.area ?? "");
  const [approach, setApproach] = useState<Approach | "">(defaults.approach ?? "");

  return (
    <form onSubmit={onSubmit} className="grid gap-7" noValidate>
      {defaults.situation_slug && <input type="hidden" name="situation_slug" value={defaults.situation_slug} />}
      {defaults.custom_situation_id && (
        <input type="hidden" name="custom_situation_id" value={defaults.custom_situation_id} />
      )}
      <input type="hidden" name="level" value={level} />
      <input type="hidden" name="area" value={area} />
      <input type="hidden" name="approach" value={approach} />

      <fieldset>
        <legend className="mb-2 text-[15px] font-semibold">Typ av fokus</legend>
        <div className="grid grid-cols-2 gap-2">
          {(
            [
              ["main", "Huvudfokus", hasMain ? "Ersätter ditt nuvarande" : "Det du främst utvecklar"],
              ["complement", "Kompletterande", complementsFull ? "Du har redan tre" : "Ett av upp till tre"],
            ] as const
          ).map(([value, title, hint]) => (
            <button
              key={value}
              type="button"
              disabled={value === "complement" && complementsFull}
              aria-pressed={level === value}
              onClick={() => setLevel(value)}
              className={cx(
                "rounded-2xl border p-3 text-left transition disabled:opacity-40",
                level === value ? "border-lime bg-lime-soft" : "border-line bg-surface-2 hover:border-line-strong",
              )}
            >
              <span className="block font-semibold">{title}</span>
              <span className="block text-xs text-muted">{hint}</span>
            </button>
          ))}
        </div>
      </fieldset>

      <div>
        <Label htmlFor="title" hint="En kort rubrik som du känner igen.">
          Rubrik
        </Label>
        <Input id="title" name="title" maxLength={120} defaultValue={defaults.title} placeholder="T.ex. Aktivt fotarbete som 2:a" />
        <FieldError>{state.fieldErrors?.title}</FieldError>
      </div>

      <fieldset>
        <legend className="mb-2 text-[15px] font-semibold">Område</legend>
        <div className="flex flex-wrap gap-2">
          {AREA_ORDER.map((a) => (
            <button
              key={a}
              type="button"
              aria-pressed={area === a}
              onClick={() => setArea(a)}
              className={cx(
                "rounded-full border px-4 py-2 text-sm font-semibold transition",
                area === a ? "border-lime bg-lime text-lime-ink" : "border-line bg-surface-2 text-muted hover:text-text",
              )}
            >
              {AREAS[a]}
            </button>
          ))}
        </div>
        <FieldError>{state.fieldErrors?.area && "Välj ett område."}</FieldError>
        {area === "physical" && (
          <p className="mt-2 text-sm text-amber">
            Fysiska fokusområden har ett längre perspektiv – minst en månad innan du utvärderar.
          </p>
        )}
      </fieldset>

      <fieldset>
        <legend className="mb-2 text-[15px] font-semibold">Vad handlar det om?</legend>
        <div className="grid gap-2">
          {APPROACH_ORDER.map((a) => {
            const info = APPROACHES[a];
            const active = approach === a;
            const color = { lime: "border-lime bg-lime-soft", sky: "border-sky bg-sky-soft", amber: "border-amber bg-amber-soft" }[
              info.tone as "lime" | "sky" | "amber"
            ];
            return (
              <button
                key={a}
                type="button"
                aria-pressed={active}
                onClick={() => setApproach(active ? "" : a)}
                className={cx(
                  "rounded-2xl border p-3 text-left transition",
                  active ? color : "border-line bg-surface-2 hover:border-line-strong",
                )}
              >
                <span className="block font-semibold">{info.label}</span>
                <span className="block text-sm text-muted">{info.lead}</span>
              </button>
            );
          })}
        </div>
      </fieldset>

      <ReflectiveTextarea
        name="what"
        prompt="focus-what"
        area={area || null}
        label="VAD vill du utveckla?"
        hint="Beskriv med egna ord."
        placeholder="Jag vill…"
        error={state.fieldErrors?.what}
      />
      <ReflectiveTextarea
        name="how"
        prompt="focus-how"
        area={area || null}
        label="HUR ska du agera?"
        hint="Vad gör du konkret i situationen?"
        placeholder="När … ska jag …"
        error={state.fieldErrors?.how}
      />
      <ReflectiveTextarea
        name="why"
        prompt="focus-why"
        area={area || null}
        label="VARFÖR är det viktigt?"
        hint="Och vad behöver du förstå?"
        placeholder="Det är viktigt eftersom…"
        error={state.fieldErrors?.why}
      />

      <div>
        <Label htmlFor="review_on" hint="Frivilligt. Du får en påminnelse att stämma av.">
          När vill du utvärdera?
        </Label>
        <Input id="review_on" name="review_on" type="date" min={minReviewDate} />
      </div>

      <FormMessage error={state.error} />
      <div className="grid grid-cols-2 gap-2">
        <SubmitButton pending={pending} size="lg">Spara fokus</SubmitButton>
        <ButtonLink href="/plan" variant="secondary" size="lg">
          Avbryt
        </ButtonLink>
      </div>
    </form>
  );
}
