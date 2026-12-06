import { ConfirmButton } from "@/components/confirm-button";
import { SubmitButton } from "@/components/submit-button";
import { Badge, cx } from "@/components/ui";
import { quickStartTraining } from "@/lib/actions/activity";
import { deletePlay, deleteTry, logTry, setPlayStatus } from "@/lib/actions/samarbeten";
import type { PlayWithTries } from "@/lib/data/samarbeten";
import { formatDate } from "@/lib/dates";
import {
  PLAY_STATUS,
  TRY_CONTEXT,
  TRY_OUTCOME,
  statusSuggestion,
  tryStats,
  tryStatsText,
  type PlayStatus,
  type TryContext,
  type TryOutcome,
} from "@/lib/samarbeten";
import { EditPlayForm } from "./edit-play-form";

const dotTone: Record<TryOutcome, string> = {
  good: "bg-lime",
  mixed: "bg-amber",
  bad: "bg-faint/60",
};

function StatusButton({
  id,
  to,
  children,
  variant = "secondary",
}: {
  id: string;
  to: PlayStatus;
  children: React.ReactNode;
  variant?: "secondary" | "ghost" | "primary";
}) {
  return (
    <form action={setPlayStatus}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="status" value={to} />
      <SubmitButton variant={variant} size="sm" pendingText="Sparar…">
        {children}
      </SubmitButton>
    </form>
  );
}

export function PlayCard({
  play,
  context,
  teammateLabel,
}: {
  play: PlayWithTries;
  context: TryContext;
  teammateLabel: string;
}) {
  const status = play.status as PlayStatus;
  const stats = tryStats(play.tries);
  const suggestion = statusSuggestion(status, stats);
  const recent = play.tries.slice(0, 8).reverse();
  const dropped = status === "dropped";

  return (
    <article className={cx("glass rounded-[var(--radius-card)] border p-4", dropped && "opacity-80")}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className={cx("font-display text-2xl font-bold uppercase leading-none", dropped && "text-muted")}>
            {play.name}
          </h3>
          {play.note && <p className="mt-1.5 whitespace-pre-line text-[15px] text-muted">{play.note}</p>}
        </div>
        <Badge tone={PLAY_STATUS[status].tone} className="shrink-0">
          {PLAY_STATUS[status].label}
        </Badge>
      </div>

      <div className="mt-3 flex items-center gap-2.5 text-sm text-muted">
        {recent.length > 0 && (
          <span className="flex items-center gap-1" aria-hidden>
            {recent.map((t) => (
              <span
                key={t.id}
                className={cx(
                  "h-2.5 w-2.5 rounded-full",
                  dotTone[t.outcome as TryOutcome],
                  t.context === "match" && "ring-2 ring-ember/70 ring-offset-1 ring-offset-transparent",
                )}
              />
            ))}
          </span>
        )}
        <span>{tryStatsText(stats)}</span>
      </div>

      {suggestion && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-sky/30 bg-sky-soft px-3 py-2.5 text-sm">
          <p className="min-w-0 flex-1">{suggestion.text}</p>
          <StatusButton id={play.id} to={suggestion.to}>
            {suggestion.to === "works" ? "Behåll" : "Ta bort"}
          </StatusButton>
        </div>
      )}

      {!dropped && (
        <form action={logTry} className="mt-4">
          <input type="hidden" name="play_id" value={play.id} />
          <input type="hidden" name="context" value={context} />
          <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-faint">
            Hur gick det?{" "}
            <span className={context === "match" ? "text-ember" : "text-lime"}>{TRY_CONTEXT[context]}</span>
          </p>
          <div className="grid grid-cols-3 gap-2">
            <SubmitButton
              name="outcome"
              value="good"
              size="sm"
              pendingText="Funkade"
              className="whitespace-nowrap !px-1.5 !text-[13px]"
            >
              Funkade
            </SubmitButton>
            <SubmitButton
              name="outcome"
              value="mixed"
              variant="secondary"
              size="sm"
              pendingText="Sådär"
              className="whitespace-nowrap !px-1.5 !text-[13px]"
            >
              Sådär
            </SubmitButton>
            <SubmitButton
              name="outcome"
              value="bad"
              variant="secondary"
              size="sm"
              pendingText="Funkade inte"
              className="whitespace-nowrap !px-1.5 !text-[13px]"
            >
              Funkade inte
            </SubmitButton>
          </div>
        </form>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-line pt-3">
        {status === "testing" && (
          <>
            <StatusButton id={play.id} to="works">
              Behåll – det funkar
            </StatusButton>
            <StatusButton id={play.id} to="dropped" variant="ghost">
              Ta bort
            </StatusButton>
          </>
        )}
        {status === "works" && (
          <StatusButton id={play.id} to="dropped" variant="ghost">
            Ta bort
          </StatusButton>
        )}
        {dropped && (
          <>
            <StatusButton id={play.id} to="testing">
              Testa igen
            </StatusButton>
            <form action={deletePlay}>
              <input type="hidden" name="id" value={play.id} />
              <ConfirmButton
                message={`Radera ${play.name} för gott? Försöken försvinner också.`}
                className="px-2 text-sm font-semibold text-danger hover:underline"
              >
                Radera för gott
              </ConfirmButton>
            </form>
          </>
        )}
      </div>

      <details className="group mt-3">
        <summary className="cursor-pointer list-none text-sm font-semibold text-muted hover:text-text">
          <span className="group-open:hidden">Mer – ändra, träna på det, historik</span>
          <span className="hidden group-open:inline">Visa mindre</span>
        </summary>
        <div className="mt-3 grid gap-4">
          {!dropped && (
            <form action={quickStartTraining}>
              <input type="hidden" name="focus_title" value={`${play.name} med ${teammateLabel}`.slice(0, 160)} />
              <input type="hidden" name="intention" value={play.note ?? ""} />
              <input type="hidden" name="teammate_play_id" value={play.id} />
              <SubmitButton variant="secondary" size="sm" pendingText="Startar…" className="w-full">
                Gör till dagens träningsfokus
              </SubmitButton>
            </form>
          )}
          <EditPlayForm id={play.id} name={play.name} note={play.note} />
          {play.tries.length > 0 && (
            <div>
              <p className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-faint">Försök</p>
              <ul className="grid gap-1">
                {play.tries.map((t) => (
                  <li key={t.id} className="flex items-center gap-2 text-sm">
                    <span
                      aria-hidden
                      className={cx("h-2 w-2 shrink-0 rounded-full", dotTone[t.outcome as TryOutcome])}
                    />
                    <span className="min-w-0 flex-1 truncate">
                      {formatDate(t.tried_on)} · {TRY_CONTEXT[t.context as TryContext]} ·{" "}
                      <span className="font-semibold">{TRY_OUTCOME[t.outcome as TryOutcome].label}</span>
                      {t.note && <span className="text-muted"> – {t.note}</span>}
                    </span>
                    <form action={deleteTry}>
                      <input type="hidden" name="id" value={t.id} />
                      <button
                        type="submit"
                        aria-label="Ta bort försöket"
                        className="grid h-7 w-7 place-items-center rounded-full text-faint hover:bg-white/5 hover:text-text"
                      >
                        ×
                      </button>
                    </form>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </details>
    </article>
  );
}
