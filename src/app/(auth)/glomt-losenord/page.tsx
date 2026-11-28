"use client";

import { useActionForm } from "@/components/use-action-form";
import Link from "next/link";

import { requestPasswordReset } from "@/lib/actions/auth";
import { FieldError, FormMessage, Input, Label } from "@/components/ui";
import { SubmitButton } from "@/components/submit-button";

export default function ForgotPasswordPage() {
  const [state, onSubmit, pending] = useActionForm(requestPasswordReset, {});
  return (
    <>
      <h1 className="font-display text-4xl font-extrabold uppercase">Glömt lösenordet</h1>
      <p className="mt-2 text-muted">Vi skickar en länk så att du kan välja ett nytt.</p>
      <div className="mt-8">
        {state.ok ? (
          <FormMessage success={state.message} />
        ) : (
          <form onSubmit={onSubmit} className="grid gap-5" noValidate>
            <div>
              <Label htmlFor="email">E-post</Label>
              <Input id="email" name="email" type="email" autoComplete="email" required />
              <FieldError>{state.fieldErrors?.email}</FieldError>
            </div>
            <SubmitButton pending={pending} size="lg" pendingText="Skickar…">
              Skicka länk
            </SubmitButton>
          </form>
        )}
      </div>
      <p className="mt-8 text-center text-sm text-muted">
        <Link href="/logga-in" className="underline underline-offset-4">
          Tillbaka till inloggningen
        </Link>
      </p>
    </>
  );
}
