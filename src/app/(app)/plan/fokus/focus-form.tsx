"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { FocusBadges } from "@/components/focus";
import { ReflectiveTextarea } from "@/components/reflective-textarea";
import { SubmitButton } from "@/components/submit-button";
import { useActionForm } from "@/components/use-action-form";
import { Button, FieldError, FormMessage, Input, Label, cx } from "@/components/ui";
import { scrollPageToTop } from "@/components/view-switcher";
import { createFocus } from "@/lib/actions/plan";
import { AREA_LEADS, AREA_PLACEHOLDERS, focusSuggestions, reviewOptions } from "@/lib/focus-guide";
import { APPROACHES, APPROACH_ORDER, AREAS, AREA_ORDER, TRAIT_LABELS, type Approach, type Area } from "@/lib/labels";

type Defaults = {
  level: "main" | "complement";
  title?: string;
  area?: Area;
  situation_slug?: string | null;
  custom_situation_id?: string | null;
};

type Source = { title: string; category?: string; questions: string[] };

const STEPS = ["Område", "Utgå från", "Vad", "Hur", "Varför", "Klart"] as const;
const LAST = STEPS.length - 1;

/**
 * Nytt fokus – en fråga i taget, som spelidentiteten. Allt ligger i samma
 * formulär (stegen döljs bara), så inget som skrivits försvinner när man går
 * fram och tillbaka.
 */
export function FocusWizard({
  defaults,
  hasMain,
  mainTitle,
  complementsFull,
  today,
  minReviewDate,
  traits,
  source,
}: {
  defaults: Defaults;
  hasMain: boolean;
  mainTitle?: string;
  complementsFull: boolean;
  today: string;
  minReviewDate: string;
  traits: { kind: string; text: string }[];
  source?: Source | null;
}) {
  const [state, onSubmit, pending] = useActionForm(createFocus, {});
  const formRef = useRef<HTMLFormElement>(null);
  const headings = useRef<(HTMLHeadingElement | null)[]>([]);
  const [step, setStep] = useState(0);
  const [stepError, setStepError] = useState<string | null>(null);
  const [level, setLevel] = useState(defaults.level);
  const [area, setArea] = useState<Area | "">(defaults.area ?? "");
  const [approach, setApproach] = useState<Approach | "">("");
  const [title, setTitle] = useState(defaults.title ?? "");
  const [review, setReview] = useState("");
  const [ownDate, setOwnDate] = useState(false);
  const [texts, setTexts] = useState({ what: "", how: "", why: "" });

  const isMain = level === "main";
  const suggestions = source ? [] : focusSuggestions(area, approach, traits);
  const options = reviewOptions(today, area);

  function goTo(target: number) {
    const form = formRef.current;
    if (form) {
      const data = new FormData(form);
      setTexts({
        what: String(data.get("what") ?? "").trim(),
        how: String(data.get("how") ?? "").trim(),
        why: String(data.get("why") ?? "").trim(),
      });
    }
    setStepError(null);
    setStep(target);
    scrollPageToTop();
    requestAnimationFrame(() => headings.current[target]?.focus({ preventScroll: true }));
  }

  function next() {
    if (step === 0 && !area) return setStepError("Välj ett område.");
    if (step === 2 && !title.trim()) return setStepError("Ge ditt fokus en kort rubrik.");
    goTo(Math.min(step + 1, LAST));
  }

  // Säger servern nej till något fält, visa steget där det står.
  const [seenState, setSeenState] = useState(state);
  if (state !== seenState) {
    setSeenState(state);
    if (state.fieldErrors?.area) setStep(0);
    else if (state.fieldErrors?.title) setStep(2);
  }

  const heading = (i: number, text: string, lead?: React.ReactNode) => (
    <div>
      <h2
        ref={(el) => {
          headings.current[i] = el;
        }}
        tabIndex={-1}
        className="font-display text-3xl font-bold uppercase leading-tight outline-none"
      >
        {text}
      </h2>
      {lead && <p className="mt-2 text-muted">{lead}</p>}
    </div>
  );

  return (
    <form
      ref={formRef}
      onSubmit={onSubmit}
      noValidate
      onKeyDown={(e) => {
        if (e.key === "Enter" && step < LAST && (e.target as HTMLElement).tagName === "INPUT") {
          e.preventDefault();
          next();
        }
      }}
    >
      {defaults.situation_slug && <input type="hidden" name="situation_slug" value={defaults.situation_slug} />}
      {defaults.custom_situation_id && (
        <input type="hidden" name="custom_situation_id" value={defaults.custom_situation_id} />
      )}
      <input type="hidden" name="level" value={level} />
      <input type="hidden" name="area" value={area} />
      <input type="hidden" name="approach" value={approach} />
      <input type="hidden" name="review_on" value={review} />

      <ol className="mb-6 grid grid-cols-6 gap-1.5" aria-label={`Steg ${step + 1} av ${STEPS.length}`}>
        {STEPS.map((label, i) => (
          <li key={label} className="text-center" aria-current={i === step ? "step" : undefined}>
            <div className={cx("h-1.5 rounded-full", i <= step ? "bg-lime" : "bg-surface-3")} />
            <span
              className={cx(
                "mt-1.5 block truncate text-[11px] font-semibold",
                i === step ? "text-text" : "text-faint",
              )}
            >
              {label}
            </span>
          </li>
        ))}
      </ol>

      {source && (
        <div className="mb-6 rounded-2xl border border-lime/30 bg-lime-soft px-4 py-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-lime">
            Utgår från{source.category ? `: ${source.category}` : ""}
          </p>
          <p className="mt-0.5 font-semibold">{source.title}</p>
        </div>
      )}

      {/* ------------------------------------------------ 1. Område */}
      <section hidden={step !== 0} className="grid gap-6">
        {heading(
          0,
          "Vilken del av spelet?",
          isMain
            ? "Ditt huvudfokus är det du främst vill utveckla just nu."
            : "Ett kompletterande fokus utvecklar du vid sidan av huvudfokuset.",
        )}
        <div className="grid gap-2">
          {AREA_ORDER.map((a) => (
            <button
              key={a}
              type="button"
              aria-pressed={area === a}
              onClick={() => {
                setArea(a);
                setStepError(null);
              }}
              className={cx(
                "rounded-2xl border p-3.5 text-left transition",
                area === a ? "border-lime bg-lime-soft" : "border-line bg-surface-2 hover:border-line-strong",
              )}
            >
              <span className="block font-semibold">{AREAS[a]}</span>
              <span className="block text-sm text-muted">{AREA_LEADS[a]}</span>
            </button>
          ))}
        </div>
        {area === "physical" && (
          <p className="text-sm text-amber">
            Fysiska fokusområden har ett längre perspektiv – minst en månad innan du utvärderar.
          </p>
        )}
      </section>

      {/* ------------------------------------------------ 2. Utgå från */}
      <section hidden={step !== 1} className="grid gap-6">
        {heading(1, "Vad handlar det om?", "Välj det som passar bäst. Frivilligt.")}
        <div className="grid gap-2">
          {APPROACH_ORDER.map((a) => {
            const info = APPROACHES[a];
            const active = approach === a;
            const color = { lime: "border-lime bg-lime-soft", sky: "border-sky bg-sky-soft", amber: "border-amber bg-amber-soft" }[
              info.tone as "lime" | "sky" | "amber"
            ];
            const mine = traits.filter((t) => t.kind === a).slice(0, 2);
            return (
              <button
                key={a}
                type="button"
                aria-pressed={active}
                onClick={() => setApproach(active ? "" : a)}
                className={cx(
                  "rounded-2xl border p-3.5 text-left transition",
                  active ? color : "border-line bg-surface-2 hover:border-line-strong",
                )}
              >
                <span className="block font-semibold">{info.label}</span>
                <span className="block text-sm text-muted">{info.lead}</span>
                {mine.length > 0 && (
                  <span className="mt-1.5 block text-xs text-faint">
                    {TRAIT_LABELS[a].plural} i din plan: {mine.map((t) => t.text).join(" · ")}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </section>

      {/* ------------------------------------------------ 3. Vad */}
      <section hidden={step !== 2} className="grid gap-6">
        {heading(2, "Vad vill du utveckla?", "Ge ditt fokus en kort rubrik.")}
        <div>
          <Label htmlFor="title">Rubrik</Label>
          <Input
            id="title"
            name="title"
            maxLength={120}
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              setStepError(null);
            }}
            placeholder={area ? AREA_PLACEHOLDERS[area] : "T.ex. Aktivt fotarbete som 2:a"}
          />
          <FieldError>{state.fieldErrors?.title}</FieldError>
          {suggestions.length > 0 && (
            <div className="mt-3">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-faint">Förslag</p>
              <div className="flex flex-wrap gap-2">
                {suggestions.map((s) => (
                  <button
                    key={s.text}
                    type="button"
                    aria-pressed={title === s.text}
                    onClick={() => {
                      setTitle(s.text);
                      setStepError(null);
                    }}
                    className={cx(
                      "rounded-full border px-3.5 py-2 text-sm font-semibold transition",
                      title === s.text
                        ? "border-lime bg-lime text-lime-ink"
                        : s.from === "plan"
                          ? "border-lime/30 bg-surface-2 text-text hover:border-lime"
                          : "border-line bg-surface-2 text-muted hover:text-text",
                    )}
                  >
                    {s.text}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
        {source && source.questions.length > 0 && (
          <ul className="grid gap-1.5 rounded-2xl border border-sky/25 bg-sky-soft px-4 py-3 text-sm">
            {source.questions.map((q) => (
              <li key={q} className="flex gap-2">
                <span aria-hidden className="text-sky">
                  ?
                </span>
                {q}
              </li>
            ))}
          </ul>
        )}
        <ReflectiveTextarea
          name="what"
          prompt="focus-what"
          area={area || null}
          label="Beskriv mer"
          optional
          placeholder="Jag vill…"
          error={state.fieldErrors?.what}
        />
      </section>

      {/* ------------------------------------------------ 4. Hur */}
      <section hidden={step !== 3} className="grid gap-6">
        {heading(3, "Hur ska du agera?", "Vad gör du konkret på planen? Frivilligt – du kan fylla i det senare.")}
        <ReflectiveTextarea
          name="how"
          prompt="focus-how"
          area={area || null}
          rows={4}
          placeholder="När … ska jag …"
          error={state.fieldErrors?.how}
        />
      </section>

      {/* ------------------------------------------------ 5. Varför */}
      <section hidden={step !== 4} className="grid gap-6">
        {heading(4, "Varför är det viktigt?", "Vad blir bättre – för dig eller för laget? Frivilligt.")}
        <ReflectiveTextarea
          name="why"
          prompt="focus-why"
          area={area || null}
          rows={4}
          placeholder="Det är viktigt eftersom…"
          error={state.fieldErrors?.why}
        />
      </section>

      {/* ------------------------------------------------ 6. Klart */}
      <section hidden={step !== LAST} className="grid gap-6">
        {heading(LAST, "Ser det bra ut?", "Tryck på Ändra om du vill rätta något.")}

        <div className="glass grid gap-4 rounded-[var(--radius-card)] border p-5">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-lime">
                {isMain ? "Huvudfokus" : "Kompletterande fokus"}
              </p>
              <p className="mt-1 font-display text-2xl font-bold uppercase leading-tight">{title || "Ingen rubrik"}</p>
              {area && (
                <div className="mt-2">
                  <FocusBadges focus={{ area, approach: approach || null }} />
                </div>
              )}
            </div>
            <ChangeButton onClick={() => goTo(2)} label="rubriken" />
          </div>
          {(
            [
              ["VAD", texts.what, 2],
              ["HUR", texts.how, 3],
              ["VARFÖR", texts.why, 4],
            ] as const
          ).map(([label, value, target]) => (
            <div key={label} className="flex items-start justify-between gap-3 border-t border-line pt-3">
              <div className="min-w-0">
                <p className="text-xs font-bold tracking-[0.14em] text-lime">{label}</p>
                <p className="mt-1 whitespace-pre-line text-[15px]">
                  {value || <span className="text-faint">Inte ifyllt – går bra att fylla i senare.</span>}
                </p>
              </div>
              <ChangeButton onClick={() => goTo(target)} label={label} />
            </div>
          ))}
        </div>

        {hasMain && (
          <fieldset>
            <legend className="mb-2 text-[15px] font-semibold">Typ av fokus</legend>
            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  ["complement", "Kompletterande", complementsFull ? "Du har redan tre" : "Ett av upp till tre"],
                  ["main", "Huvudfokus", mainTitle ? `Ersätter ”${mainTitle}”` : "Ersätter ditt nuvarande"],
                ] as const
              ).map(([value, label, hint]) => (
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
                  <span className="block font-semibold">{label}</span>
                  <span className="line-clamp-2 block text-xs text-muted">{hint}</span>
                </button>
              ))}
            </div>
          </fieldset>
        )}

        <fieldset>
          <legend className="mb-2 text-[15px] font-semibold">När vill du utvärdera?</legend>
          <div className="flex flex-wrap gap-2">
            {options.map((o) => (
              <Chip
                key={o.label}
                active={!ownDate && review === o.value}
                onClick={() => {
                  setOwnDate(false);
                  setReview(o.value);
                }}
              >
                {o.label}
              </Chip>
            ))}
            <Chip active={ownDate} onClick={() => setOwnDate(true)}>
              Eget datum
            </Chip>
          </div>
          {ownDate && (
            <div className="mt-3">
              <Label htmlFor="review_date">Datum</Label>
              <Input
                id="review_date"
                type="date"
                min={minReviewDate}
                value={review}
                onChange={(e) => setReview(e.target.value)}
              />
            </div>
          )}
          {area === "physical" && !review && (
            <p className="mt-2 text-sm text-muted">Bestämmer du senare föreslår vi om en månad.</p>
          )}
        </fieldset>

        <FormMessage error={state.error} />
      </section>

      {/* Knapparna ligger i en docka ovanför menyn – alltid på samma plats, även när steget är långt. */}
      <div className="glass sticky bottom-[calc(env(safe-area-inset-bottom)+116px)] z-30 mt-8 rounded-[22px] border !border-line-strong p-2.5 lg:bottom-4">
        {stepError && (
          <p className="px-1.5 pb-2 text-sm font-semibold text-danger" role="alert">
            {stepError}
          </p>
        )}
        <div className="flex gap-2">
          {step > 0 && (
            <Button type="button" variant="secondary" size="lg" onClick={() => goTo(step - 1)}>
              Tillbaka
            </Button>
          )}
          {step < LAST ? (
            <Button type="button" size="lg" className="flex-1" onClick={next}>
              Fortsätt
            </Button>
          ) : (
            <SubmitButton pending={pending} size="lg" className="flex-1" pendingText="Sparar…">
              Spara fokus
            </SubmitButton>
          )}
        </div>
      </div>

      <div className="mt-4 text-right text-sm font-semibold">
        <Link href="/plan" className="text-muted hover:text-text">
          Avbryt
        </Link>
      </div>
    </form>
  );
}

function ChangeButton({ onClick, label }: { onClick: () => void; label: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`Ändra ${label}`}
      className="-my-1 shrink-0 rounded-lg px-2 py-1 text-xs font-semibold text-muted hover:bg-white/5 hover:text-text"
    >
      Ändra
    </button>
  );
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cx(
        "rounded-full border px-4 py-2 text-sm font-semibold transition",
        active ? "border-lime bg-lime text-lime-ink" : "border-line bg-surface-2 text-muted hover:text-text",
      )}
    >
      {children}
    </button>
  );
}
