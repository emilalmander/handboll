"use client";

import { SubmitButton } from "@/components/submit-button";
import { useActionForm } from "@/components/use-action-form";
import { FieldError, FormMessage, Textarea, buttonClass } from "@/components/ui";
import { replyToFeedback } from "@/lib/actions/lag";

/**
 * Tränarens svar på en begäran om återkoppling. På en öppen fråga finns också
 * "Klar utan svar" (t.ex. när man pratat på träningen). I historiken används
 * samma formulär för att svara i efterhand eller ändra svaret.
 */
export function FeedbackReplyForm({
  id,
  groupId,
  name,
  defaultReply,
  allowDone = false,
}: {
  id: string;
  groupId: string;
  name: string;
  defaultReply?: string | null;
  allowDone?: boolean;
}) {
  const [state, onSubmit, pending] = useActionForm(replyToFeedback, {});
  const field = `reply-${id}`;
  return (
    <form onSubmit={onSubmit} className="grid gap-2.5" noValidate>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="group_id" value={groupId} />
      <label htmlFor={field} className="sr-only">
        Svar till {name}
      </label>
      <Textarea
        id={field}
        name="reply"
        rows={2}
        maxLength={1000}
        defaultValue={defaultReply ?? ""}
        placeholder={`Svara ${name}…`}
      />
      <FieldError>{state.fieldErrors?.reply}</FieldError>
      <FormMessage error={state.error} success={state.ok && !allowDone ? state.message : null} />
      <div className="flex flex-wrap gap-2">
        <SubmitButton name="intent" value="reply" pending={pending} pendingText="Skickar…" size="sm">
          {defaultReply ? "Spara svar" : "Skicka svar"}
        </SubmitButton>
        {allowDone && (
          <button type="submit" name="intent" value="done" disabled={pending} className={buttonClass("ghost", "sm")}>
            Klar utan svar
          </button>
        )}
      </div>
    </form>
  );
}
