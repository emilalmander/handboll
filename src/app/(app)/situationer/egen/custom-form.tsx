"use client";

import { useActionForm } from "@/components/use-action-form";

import { SubmitButton } from "@/components/submit-button";
import { ButtonLink, FieldError, FormMessage, Input, Label, Select, Textarea } from "@/components/ui";
import { CATEGORIES, SIDE_LABELS, type Side } from "@/content/situationer";
import { saveCustomSituation } from "@/lib/actions/activity";

type Defaults = {
  id?: string;
  title?: string;
  category?: string;
  description?: string | null;
  questions?: string[];
  my_focus?: string | null;
};

export function CustomSituationForm({ defaults = {} }: { defaults?: Defaults }) {
  const [state, onSubmit, pending] = useActionForm(saveCustomSituation, {});
  const sides: Side[] = ["attack", "defense", "general"];
  return (
    <form onSubmit={onSubmit} className="grid gap-6" noValidate>
      {defaults.id && <input type="hidden" name="id" value={defaults.id} />}
      <div>
        <Label htmlFor="title" hint="Beskriv situationen kort, t.ex. ”När 3:an kliver mot mig som mittnia”.">
          Situation
        </Label>
        <Input id="title" name="title" maxLength={120} defaultValue={defaults.title} />
        <FieldError>{state.fieldErrors?.title}</FieldError>
      </div>
      <div>
        <Label htmlFor="category">Kategori</Label>
        <Select id="category" name="category" defaultValue={defaults.category ?? "anfall-med-boll"}>
          {sides.map((side) => (
            <optgroup key={side} label={SIDE_LABELS[side]}>
              {CATEGORIES.filter((c) => c.side === side).map((c) => (
                <option key={c.key} value={c.key}>
                  {c.label}
                </option>
              ))}
            </optgroup>
          ))}
        </Select>
      </div>
      <div>
        <Label htmlFor="description" hint="Vad händer? Vad gör det svårt?">
          Beskrivning
        </Label>
        <Textarea id="description" name="description" rows={3} defaultValue={defaults.description ?? ""} />
      </div>
      <div>
        <Label htmlFor="questions" hint="En fråga per rad. Vad vill du fundera på?">
          Mina frågor
        </Label>
        <Textarea
          id="questions"
          name="questions"
          rows={4}
          defaultValue={(defaults.questions ?? []).join("\n")}
          placeholder={"Vad händer när…?\nVilka alternativ har jag?"}
        />
      </div>
      <div>
        <Label htmlFor="my_focus" hint="Hur vill du agera?">
          Mitt fokus
        </Label>
        <Textarea id="my_focus" name="my_focus" rows={3} defaultValue={defaults.my_focus ?? ""} />
      </div>
      <FormMessage error={state.error} />
      <div className="grid grid-cols-2 gap-2">
        <SubmitButton pending={pending} size="lg">Spara situation</SubmitButton>
        <ButtonLink href={defaults.id ? `/situationer/egen/${defaults.id}` : "/situationer?flik=egna"} variant="secondary" size="lg">
          Avbryt
        </ButtonLink>
      </div>
    </form>
  );
}
