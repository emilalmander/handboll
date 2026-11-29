"use client";

import { useActionForm } from "@/components/use-action-form";
import { useState } from "react";
import { SubmitButton } from "@/components/submit-button";
import { ButtonLink, FieldError, FormMessage, Input, Label, PageHeader, cx } from "@/components/ui";
import { createMatch } from "@/lib/actions/activity";

export default function NewMatchPage() {
  const [state, onSubmit, pending] = useActionForm(createMatch, {});
  const [venue, setVenue] = useState("");
  const today = new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Stockholm" });

  return (
    <>
      <PageHeader back={{ href: "/match", label: "Matcher" }} crumb="Ny match" eyebrow="Match" title="Ny match" />
      <form onSubmit={onSubmit} className="grid gap-6" noValidate>
        <div>
          <Label htmlFor="opponent">Motståndare</Label>
          <Input id="opponent" name="opponent" maxLength={80} placeholder="T.ex. IK Norrsken" autoFocus />
          <FieldError>{state.fieldErrors?.opponent}</FieldError>
        </div>
        <div>
          <Label htmlFor="match_date">Datum</Label>
          <Input id="match_date" name="match_date" type="date" defaultValue={today} />
          <FieldError>{state.fieldErrors?.match_date}</FieldError>
        </div>
        <fieldset>
          <legend className="mb-2 text-[15px] font-semibold">Hemma eller borta?</legend>
          <div className="grid grid-cols-3 gap-2">
            {[
              ["home", "Hemma"],
              ["away", "Borta"],
              ["neutral", "Neutral"],
            ].map(([v, label]) => (
              <button
                key={v}
                type="button"
                aria-pressed={venue === v}
                onClick={() => setVenue(venue === v ? "" : v)}
                className={cx(
                  "h-12 rounded-2xl border font-semibold transition",
                  venue === v ? "border-ember bg-ember-soft text-ember" : "border-line bg-surface-2 hover:border-line-strong",
                )}
              >
                {label}
              </button>
            ))}
          </div>
          <input type="hidden" name="venue" value={venue} />
        </fieldset>
        <FormMessage error={state.error} />
        <div className="grid grid-cols-2 gap-2">
          <SubmitButton pending={pending} variant="match" size="lg">
            Skapa matchplan
          </SubmitButton>
          <ButtonLink href="/match" variant="secondary" size="lg">
            Avbryt
          </ButtonLink>
        </div>
      </form>
    </>
  );
}
