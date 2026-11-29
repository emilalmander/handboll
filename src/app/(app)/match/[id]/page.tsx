import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ConfirmButton } from "@/components/confirm-button";
import { Badge, ButtonLink, Card, FormMessage, PageHeader, SectionTitle } from "@/components/ui";
import { deleteMatch, deleteMatchNote } from "@/lib/actions/activity";
import { requireProfile } from "@/lib/auth";
import { getMatch } from "@/lib/data/activity";
import { getActiveFocus, getFocus } from "@/lib/data/plan";
import { getTeammates } from "@/lib/data/samarbeten";
import { formatDateLong, relativeDay, todayISO } from "@/lib/dates";
import { NOTE_CATEGORIES } from "@/lib/labels";
import { teammateTitle, type PlayStatus } from "@/lib/samarbeten";
import { PlayChip, ShirtBadge } from "@/components/team-plays";
import { MatchFocusForm, NoteAdder } from "./match-forms";

export const metadata: Metadata = { title: "Matchplan" };

const OPEN_BY_DEFAULT = new Set(["our_plays", "my_choices"]);

export default async function MatchPage({ params, searchParams }: PageProps<"/match/[id]">) {
  await requireProfile();
  const { id } = await params;
  const { reflektion } = await searchParams;
  const data = await getMatch(id);
  if (!data) notFound();
  const { match, notes, reflection } = data;
  const [{ main, complements }, allTeammates] = await Promise.all([getActiveFocus(), getTeammates()]);
  // Snabbt bibliotek under matchen: bara samarbeten som funkar eller testas.
  const teammates = allTeammates
    .map((t) => ({ ...t, plays: t.plays.filter((p) => p.status !== "dropped") }))
    .filter((t) => t.plays.length > 0);
  const focusOptions = [main, ...complements].filter((f): f is NonNullable<typeof f> => Boolean(f));
  // Ett avslutat fokus som är kopplat till matchen ska fortfarande synas.
  if (match.focus_area_id && !focusOptions.some((f) => f.id === match.focus_area_id)) {
    const linked = await getFocus(match.focus_area_id);
    if (linked) focusOptions.push(linked);
  }

  const today = todayISO();
  const played = match.match_date < today;
  const plays = notes.filter((n) => n.category === "our_plays").map((n) => ({ id: n.id, title: n.title ?? "Spelstart" }));
  const playTitle = new Map(plays.map((p) => [p.id, p.title]));

  return (
    <>
      <PageHeader
        back={{ href: "/match", label: "Matcher" }}
        crumb={`Matchplan · ${match.opponent}`}
        eyebrow={`${relativeDay(match.match_date, today)} · ${formatDateLong(match.match_date)}`}
        title={match.opponent}
      />

      {reflektion && (
        <div className="mb-6">
          <FormMessage success="Din matchreflektion är sparad." />
        </div>
      )}

      <div className="lg:max-w-3xl">
      {(played || reflection) && (
        <Card className="mb-6 !border-ember/30">
          {reflection ? (
            <>
              <p className="text-xs font-semibold uppercase tracking-wider text-ember">Matchreflektion</p>
              {reflection.take_forward && (
                <p className="mt-1">
                  <span className="text-muted">Tar med mig: </span>
                  {reflection.take_forward}
                </p>
              )}
              <Link href={`/match/${match.id}/reflektion`} className="mt-3 inline-block text-sm font-semibold text-ember">
                Visa och redigera →
              </Link>
            </>
          ) : (
            <>
              <p className="font-semibold">Vill du reflektera över matchen?</p>
              <p className="mt-1 text-sm text-muted">Helt frivilligt. Fyra korta frågor.</p>
              <ButtonLink href={`/match/${match.id}/reflektion`} variant="match" size="sm" className="mt-3">
                Gör matchreflektion
              </ButtonLink>
            </>
          )}
        </Card>
      )}

      <h2 className="font-display text-2xl font-bold uppercase">Min matchplan</h2>
      <p className="mt-1 text-sm text-muted">
        Välj själv ut det viktigaste från lagets matchgenomgång. Att avgöra vad som är viktigt för just dig är en del av
        din utveckling.
      </p>

      <SectionTitle>Mitt fokus</SectionTitle>
      <Card>
        <MatchFocusForm
          matchId={match.id}
          focusOptions={focusOptions.map((f) => ({ id: f.id, title: f.title }))}
          focusAreaId={match.focus_area_id}
          myFocus={match.my_focus}
        />
      </Card>
      </div>

      <SectionTitle
        action={
          <Link href="/samarbeten?i=match" className="text-sm font-semibold text-muted hover:text-text">
            Alla
          </Link>
        }
      >
        Mina samarbeten
      </SectionTitle>
      {teammates.length === 0 ? (
        <Link
          href="/samarbeten/ny"
          className="glass flex items-center justify-between gap-3 rounded-2xl border border-dashed !border-line-strong px-4 py-3.5 text-sm"
        >
          <span>
            <span className="font-semibold">Bygg upp dina samarbeten</span>
            <span className="block text-muted">Vilka spelstarter kör du med vilken medspelare?</span>
          </span>
          <span aria-hidden>→</span>
        </Link>
      ) : (
        <>
          <p className="-mt-1 mb-3 text-sm text-muted">Det som funkar och det du testar – tryck för att logga hur det gick.</p>
          <ul className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
            {teammates.map((t) => (
              <li key={t.id}>
                <Link
                  href={`/samarbeten/${t.id}?i=match`}
                  className="glass flex h-full items-start gap-3 rounded-2xl border p-3 transition hover:!border-line-strong"
                >
                  <ShirtBadge number={t.shirt_number} name={t.name} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-semibold">
                      {teammateTitle(t)}
                      {t.role && <span className="font-normal text-muted"> · {t.role}</span>}
                    </span>
                    <span className="mt-1.5 flex flex-wrap gap-1.5">
                      {t.plays.map((p) => (
                        <PlayChip key={p.id} name={p.name} status={p.status as PlayStatus} />
                      ))}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}

      <SectionTitle>Anteckningar</SectionTitle>
      <div className="grid gap-3 lg:grid-cols-2 lg:items-start">
        {NOTE_CATEGORIES.map((cat) => {
          const items = notes.filter((n) => n.category === cat.key);
          return (
            <details
              key={cat.key}
              open={items.length > 0 || OPEN_BY_DEFAULT.has(cat.key)}
              className="glass group rounded-[var(--radius-card)] border"
            >
              <summary className="flex cursor-pointer list-none items-center gap-3 p-4">
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold">{cat.label}</span>
                  <span className="block text-sm text-muted">{cat.hint}</span>
                </span>
                {items.length > 0 && <Badge tone="ember">{items.length}</Badge>}
                <span aria-hidden className="text-muted group-open:rotate-180">
                  ⌄
                </span>
              </summary>
              <div className="grid gap-3 border-t border-line p-4">
                {items.length > 0 && (
                  <ul className="grid gap-2">
                    {items.map((n) => {
                      const linkedHere = cat.key === "our_plays" ? notes.filter((x) => x.linked_note_id === n.id) : [];
                      return (
                        <li key={n.id} className="rounded-2xl bg-surface-2 px-4 py-3">
                          <div className="flex items-start gap-2">
                            <div className="min-w-0 flex-1">
                              {n.title && <p className="font-semibold">{n.title}</p>}
                              {n.content && <p className="whitespace-pre-line text-[15px]">{n.content}</p>}
                              {n.linked_note_id && playTitle.has(n.linked_note_id) && (
                                <p className="mt-1.5">
                                  <Badge tone="ember">↔ {playTitle.get(n.linked_note_id)}</Badge>
                                </p>
                              )}
                              {linkedHere.length > 0 && (
                                <ul className="mt-2 grid gap-1 border-l-2 border-ember/40 pl-3 text-sm text-muted">
                                  {linkedHere.map((l) => (
                                    <li key={l.id}>{l.content}</li>
                                  ))}
                                </ul>
                              )}
                            </div>
                            <form action={deleteMatchNote}>
                              <input type="hidden" name="id" value={n.id} />
                              <input type="hidden" name="match_id" value={match.id} />
                              <button
                                type="submit"
                                aria-label="Ta bort anteckning"
                                className="grid h-7 w-7 place-items-center rounded-full text-faint hover:bg-surface-3 hover:text-text"
                              >
                                ×
                              </button>
                            </form>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
                <NoteAdder matchId={match.id} category={cat.key} plays={plays} />
              </div>
            </details>
          );
        })}
      </div>

      <form action={deleteMatch} className="mt-10 text-center">
        <input type="hidden" name="id" value={match.id} />
        <ConfirmButton message="Ta bort matchen och hela matchplanen?" className="text-sm text-faint hover:text-danger">
          Ta bort matchen
        </ConfirmButton>
      </form>
    </>
  );
}
