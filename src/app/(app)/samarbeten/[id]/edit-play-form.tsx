"use client";

import { SubmitButton } from "@/components/submit-button";
import { useActionForm } from "@/components/use-action-form";
import { FieldError, FormMessage, Input, Label, Textarea } from "@/components/ui";
import { updatePlay } from "@/lib/actions/samarbeten";

export function EditPlayForm({ id, name, note }: { id: string; name: string; note: string | null }) {
  const [state, onSubmit, pending] = useActionForm(updatePlay, {});
  return (
    <form onSubmit={onSubmit} className="grid gap-3" noValidate>
      <input type="hidden" name="id" value={id} />
      <div>
        <Label htmlFor={`name-${id}`}>Namn</Label>
        <Input id={`name-${id}`} name="name" maxLength={60} defaultValue={name} data-required />
        <FieldError>{state.fieldErrors?.name}</FieldError>
      </div>
      <div>
        <Label htmlFor={`note-${id}`} hint="Vad gör du? Vad är signalen? Vad ska du tänka på?">
          Anteckning
        </Label>
        <Textarea id={`note-${id}`} name="note" rows={3} defaultValue={note ?? ""} />
      </div>
      <FormMessage error={state.error} success={state.ok ? state.message : null} />
      <SubmitButton pending={pending} variant="secondary" size="sm" className="justify-self-start">
        Spara ändringar
      </SubmitButton>
    </form>
  );
}
