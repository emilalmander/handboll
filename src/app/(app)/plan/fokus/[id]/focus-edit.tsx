"use client";

import { useActionForm } from "@/components/use-action-form";

import { ReflectiveTextarea } from "@/components/reflective-textarea";
import { SubmitButton } from "@/components/submit-button";
import { FieldError, FormMessage, Input, Label } from "@/components/ui";
import { endFocus, updateFocus } from "@/lib/actions/plan";

type Focus = {
  id: string;
  title: string;
  area: string;
  what: string | null;
  how: string | null;
  why: string | null;
  review_on: string | null;
};

export function FocusEditForm({ focus }: { focus: Focus }) {
  const [state, onSubmit, pending] = useActionForm(updateFocus, {});
  return (
    <form onSubmit={onSubmit} className="grid gap-6" noValidate>
      <input type="hidden" name="id" value={focus.id} />
      <div>
        <Label htmlFor="title">Rubrik</Label>
        <Input id="title" name="title" defaultValue={focus.title} maxLength={120} />
        <FieldError>{state.fieldErrors?.title}</FieldError>
      </div>
      <ReflectiveTextarea name="what" prompt="focus-what" area={focus.area} label="VAD vill du utveckla?" defaultValue={focus.what} />
      <ReflectiveTextarea name="how" prompt="focus-how" area={focus.area} label="HUR ska du agera?" defaultValue={focus.how} />
      <ReflectiveTextarea name="why" prompt="focus-why" area={focus.area} label="VARFÖR är det viktigt?" defaultValue={focus.why} />
      <div>
        <Label htmlFor="review_on">Utvärdera</Label>
        <Input id="review_on" name="review_on" type="date" defaultValue={focus.review_on ?? ""} />
      </div>
      <FormMessage error={state.error} success={state.message} />
      <SubmitButton pending={pending}>Spara ändringar</SubmitButton>
    </form>
  );
}

export function EndFocusForm({ id }: { id: string }) {
  const [state, onSubmit, pending] = useActionForm(endFocus, {});
  return (
    <form onSubmit={onSubmit} className="grid gap-4">
      <input type="hidden" name="id" value={id} />
      <ReflectiveTextarea
        name="end_reflection"
        prompt="focus-end"
        label="Vad har du utvecklat – och vad tar du med dig?"
        hint="Frivilligt, men värdefullt att kunna läsa senare."
        rows={4}
      />
      <FormMessage error={state.error} />
      <SubmitButton pending={pending} variant="secondary">Avsluta och spara i historiken</SubmitButton>
    </form>
  );
}
