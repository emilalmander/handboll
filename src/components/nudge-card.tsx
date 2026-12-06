import { dismissNudge } from "@/lib/actions/plan";
import type { Nudge } from "@/lib/nudges";
import { ButtonLink } from "./ui";

export function NudgeCard({ nudge }: { nudge: Nudge }) {
  return (
    <aside className="rounded-[var(--radius-card)] border border-sky/30 bg-sky-soft p-5">
      <p className="font-semibold">{nudge.title}</p>
      <p className="mt-1 text-sm text-muted">{nudge.text}</p>
      {nudge.questions && (
        <ul className="mt-3 space-y-1.5 text-sm">
          {nudge.questions.map((q) => (
            <li key={q} className="flex gap-2">
              <span aria-hidden className="text-sky">
                ?
              </span>
              {q}
            </li>
          ))}
        </ul>
      )}
      <div className="mt-4 flex flex-wrap gap-2">
        {nudge.href && (
          <ButtonLink href={nudge.href} variant="secondary" size="sm">
            {nudge.cta ?? "Öppna"}
          </ButtonLink>
        )}
        <form action={dismissNudge}>
          <input type="hidden" name="key" value={nudge.key} />
          <button type="submit" className="h-9 rounded-xl px-3 text-sm font-semibold text-muted hover:text-text">
            {nudge.dismissLabel ?? "Inte nu"}
          </button>
        </form>
      </div>
    </aside>
  );
}
