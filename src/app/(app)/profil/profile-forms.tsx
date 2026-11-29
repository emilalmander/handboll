"use client";

import { useActionForm } from "@/components/use-action-form";

import { HandednessPicker, PositionsPicker } from "@/components/positions-picker";
import { SubmitButton } from "@/components/submit-button";
import { FieldError, FormMessage, Input, Label, Select } from "@/components/ui";
import { deleteAccount, saveDisplayName, saveProfile } from "@/lib/actions/profile";
import { ATTACK_POSITIONS, DEFENSE_POSITIONS } from "@/lib/positions";

type ProfileDefaults = {
  display_name: string;
  birth_year: number | null;
  handedness: string | null;
  attack_positions: string[];
  attack_primary: string | null;
  defense_positions: string[];
  defense_primary: string | null;
};

export function ProfileForm({ profile }: { profile: ProfileDefaults }) {
  const [state, onSubmit, pending] = useActionForm(saveProfile, {});
  const year = new Date().getFullYear();
  return (
    <form onSubmit={onSubmit} className="grid gap-7" noValidate>
      <div>
        <Label htmlFor="display_name">Namn</Label>
        <Input id="display_name" name="display_name" defaultValue={profile.display_name} maxLength={60} />
        <FieldError>{state.fieldErrors?.display_name}</FieldError>
      </div>
      <div>
        <Label htmlFor="birth_year" hint="Frivilligt.">
          Födelseår
        </Label>
        <Select id="birth_year" name="birth_year" defaultValue={profile.birth_year ?? ""}>
          <option value="">Vill inte ange</option>
          {Array.from({ length: 45 }, (_, i) => year - 10 - i).map((y) => (
            <option key={y} value={y}>
              {y}
            </option>
          ))}
        </Select>
      </div>
      <div>
        <Label>Spelhand</Label>
        <HandednessPicker defaultValue={profile.handedness} />
      </div>
      <div>
        <Label>Positioner i anfall</Label>
        <PositionsPicker
          name="attack"
          options={ATTACK_POSITIONS}
          defaultSelected={profile.attack_positions}
          defaultPrimary={profile.attack_primary}
        />
        <FieldError>{state.fieldErrors?.attack_positions}</FieldError>
      </div>
      <div>
        <Label hint="Oberoende av anfallet.">Positioner i försvar</Label>
        <PositionsPicker
          name="defense"
          options={DEFENSE_POSITIONS}
          defaultSelected={profile.defense_positions}
          defaultPrimary={profile.defense_primary}
        />
        <FieldError>{state.fieldErrors?.defense_positions}</FieldError>
      </div>
      <FormMessage error={state.error} success={state.message} />
      <SubmitButton pending={pending} size="lg">Spara profil</SubmitButton>
    </form>
  );
}

/** Tränarens profil: bara namnet. */
export function NameForm({ displayName }: { displayName: string }) {
  const [state, onSubmit, pending] = useActionForm(saveDisplayName, {});
  return (
    <form onSubmit={onSubmit} className="grid gap-4" noValidate>
      <div>
        <Label htmlFor="display_name" hint="Syns inte för spelarna – de ser gruppens namn.">
          Namn
        </Label>
        <Input id="display_name" name="display_name" defaultValue={displayName} maxLength={60} />
        <FieldError>{state.fieldErrors?.display_name}</FieldError>
      </div>
      <FormMessage error={state.error} success={state.ok ? state.message : null} />
      <SubmitButton pending={pending} className="justify-self-start">
        Spara namn
      </SubmitButton>
    </form>
  );
}

export function DeleteAccountForm() {
  const [state, onSubmit, pending] = useActionForm(deleteAccount, {});
  return (
    <form onSubmit={onSubmit} className="grid gap-4">
      <p className="text-sm text-muted">
        Allt du har skrivit raderas permanent: profil, plan, veckor, träningar, matcher och reflektioner. Det går inte att
        ångra. Ladda gärna ner dina data först.
      </p>
      <div>
        <Label htmlFor="confirm">Skriv RADERA för att bekräfta</Label>
        <Input id="confirm" name="confirm" autoComplete="off" />
        <FieldError>{state.fieldErrors?.confirm}</FieldError>
      </div>
      <FormMessage error={state.error} />
      <SubmitButton pending={pending} variant="danger" pendingText="Raderar…">
        Radera mitt konto
      </SubmitButton>
    </form>
  );
}
