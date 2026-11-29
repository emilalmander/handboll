import type { Metadata } from "next";
import Link from "next/link";
import { PlanTabs } from "@/components/plan-tabs";
import { Badge, Card, EmptyState, PageHeader, cx } from "@/components/ui";
import { requireProfile } from "@/lib/auth";
import { getMatches, getRecentSessions, getRecentWeekPlans } from "@/lib/data/activity";
import { getActiveFocus, getEndedFocus, getIdentity, getIdentitySnapshots, getTraits } from "@/lib/data/plan";
import { daysBetween, formatDate, isoWeekNumber, todayISO } from "@/lib/dates";
import { OUTCOMES, type Outcome } from "@/lib/labels";

export const metadata: Metadata = { title: "Historik" };

type Kind = "fokus" | "vecka" | "traning" | "match";
type Event = {
  date: string;
  kind: Kind;
  title: string;
  meta?: string;
  href?: string;
  badge?: { text: string; tone: "lime" | "sky" | "amber" | "ember" | "neutral" };
};

const FILTERS: { key: "alla" | Kind; label: string }[] = [
  { key: "alla", label: "Allt" },
  { key: "fokus", label: "Fokus" },
  { key: "vecka", label: "Veckor" },
  { key: "traning", label: "Träningar" },
  { key: "match", label: "Matcher" },
];

const DOT: Record<Kind, string> = { fokus: "bg-lime", vecka: "bg-sky", traning: "bg-lime/60", match: "bg-ember" };

function monthLabel(iso: string) {
  return formatDate(iso, { month: "long", year: "numeric" });
}

export default async function HistoryPage({ searchParams }: PageProps<"/historik">) {
  await requireProfile();
  const sp = await searchParams;
  const filter = FILTERS.find((f) => f.key === sp.visa)?.key ?? "alla";
  const today = todayISO();

  const [ended, active, weeks, sessions, matches, snapshots, identity, traits] = await Promise.all([
    getEndedFocus(50),
    getActiveFocus(),
    getRecentWeekPlans(52),
    getRecentSessions(200),
    getMatches(),
    getIdentitySnapshots(),
    getIdentity(),
    getTraits(),
  ]);

  const events: Event[] = [];
  for (const f of [...ended, active.main, ...active.complements]) {
    if (!f) continue;
    events.push({
      date: f.started_on,
      kind: "fokus",
      title: `Nytt ${f.level === "main" ? "huvudfokus" : "kompletterande fokus"}: ${f.title}`,
      href: `/plan/fokus/${f.id}`,
      badge: f.ended_at ? undefined : { text: "Pågår", tone: "lime" },
    });
    if (f.ended_at) {
      events.push({
        date: f.ended_at.slice(0, 10),
        kind: "fokus",
        title: `Avslutade: ${f.title}`,
        meta: f.end_reflection ?? undefined,
        href: `/plan/fokus/${f.id}`,
      });
    }
  }
  for (const w of weeks) {
    events.push({
      date: w.week_start,
      kind: "vecka",
      title: `Vecka ${isoWeekNumber(w.week_start)}`,
      meta: w.items.map((i) => i.title).join(" · ") || w.intention || undefined,
    });
  }
  for (const s of sessions) {
    events.push({
      date: s.session_date,
      kind: "traning",
      title: s.focus_title,
      meta: s.reflection ?? undefined,
      href: `/traning/${s.id}`,
      badge: s.outcome ? { text: OUTCOMES[s.outcome as Outcome].label, tone: OUTCOMES[s.outcome as Outcome].tone } : undefined,
    });
  }
  for (const m of matches) {
    if (m.match_date > today) continue;
    events.push({
      date: m.match_date,
      kind: "match",
      title: `Match mot ${m.opponent}`,
      href: `/match/${m.id}`,
      badge: m.has_reflection ? { text: "Reflektion", tone: "ember" } : undefined,
    });
  }

  const visible = events
    .filter((e) => filter === "alla" || e.kind === filter)
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  const byMonth = new Map<string, Event[]>();
  for (const e of visible) {
    const key = e.date.slice(0, 7);
    byMonth.set(key, [...(byMonth.get(key) ?? []), e]);
  }

  // En sparsam jämförelse: då och nu.
  const oldSnapshot = snapshots.find((s) => daysBetween(s.captured_at.slice(0, 10), today) >= 30);
  const oldFocus = ended.find((f) => f.ended_at && daysBetween(f.started_on, today) >= 45);
  const strengthsNow = traits.filter((t) => t.kind === "strength").map((t) => t.text);

  return (
    <>
      <PageHeader eyebrow="Utveckling över tid" title="Historik" />
      <PlanTabs active="historik" />

      {filter === "alla" && (oldSnapshot || oldFocus) && (
        <Card className="mb-8 border-sky/30">
          <p className="text-xs font-semibold uppercase tracking-wider text-sky">Då och nu</p>
          {oldSnapshot ? (
            <>
              <p className="mt-2 text-sm text-muted">
                {formatDate(oldSnapshot.captured_at.slice(0, 10), { month: "long", year: "numeric" })} beskrev du dina
                styrkor så här:
              </p>
              <p className="mt-1 font-semibold">{oldSnapshot.strengths.join(", ") || "–"}</p>
              <p className="mt-3 text-sm text-muted">Idag:</p>
              <p className="mt-1 font-semibold">{strengthsNow.join(", ") || "–"}</p>
              {oldSnapshot.player_type && identity?.player_type && oldSnapshot.player_type !== identity.player_type && (
                <div className="mt-3 grid gap-1 border-t border-line pt-3 text-sm">
                  <p>
                    <span className="text-muted">Då ville du vara: </span>
                    {oldSnapshot.player_type}
                  </p>
                  <p>
                    <span className="text-muted">Nu: </span>
                    {identity.player_type}
                  </p>
                </div>
              )}
              <p className="mt-4 text-[15px]">Har din bild av dina styrkor förändrats?</p>
            </>
          ) : (
            oldFocus && (
              <>
                <p className="mt-2 text-sm text-muted">För några månader sedan arbetade du med</p>
                <p className="mt-1 font-semibold">{oldFocus.title}</p>
                <p className="mt-4 text-[15px]">Vad gör du annorlunda idag? Har det blivit mindre begränsande?</p>
              </>
            )
          )}
        </Card>
      )}

      <nav aria-label="Filtrera" className="-mx-4 mb-6 flex gap-2 overflow-x-auto px-4 pb-1 sm:-mx-6 sm:px-6 lg:mx-0 lg:px-0">
        {FILTERS.map((f) => (
          <Link
            key={f.key}
            href={f.key === "alla" ? "/historik" : `/historik?visa=${f.key}`}
            aria-current={f.key === filter ? "page" : undefined}
            className={cx(
              "shrink-0 rounded-full border px-4 py-2 text-sm font-semibold transition",
              f.key === filter ? "btn-lime border-lime" : "btn-glass !border-line text-muted hover:text-text",
            )}
          >
            {f.label}
          </Link>
        ))}
      </nav>

      {visible.length === 0 ? (
        <EmptyState title="Ingen historik än" text="Allt du gör i GAMEPLAN sparas här, så att du kan se din utveckling över tid." />
      ) : (
        <div className="grid gap-8">
          {[...byMonth.entries()].map(([month, items]) => (
            <section key={month}>
              <h2 className="mb-3 font-display text-lg font-bold uppercase tracking-wide text-muted">
                {monthLabel(`${month}-01`)}
              </h2>
              <ol className="relative grid gap-2 border-l border-line pl-5">
                {items.map((e, i) => {
                  const body = (
                    <>
                      <span aria-hidden className={cx("absolute -left-[25px] top-4 h-2.5 w-2.5 rounded-full ring-4 ring-bg", DOT[e.kind])} />
                      <div className="flex items-start gap-2">
                        <div className="min-w-0 flex-1">
                          <p className="text-xs text-faint">{formatDate(e.date, { weekday: "short", day: "numeric", month: "short" })}</p>
                          <p className="font-semibold leading-snug">{e.title}</p>
                          {e.meta && <p className="mt-0.5 line-clamp-2 text-sm text-muted">{e.meta}</p>}
                        </div>
                        {e.badge && <Badge tone={e.badge.tone}>{e.badge.text}</Badge>}
                      </div>
                    </>
                  );
                  return (
                    <li key={`${e.kind}-${e.date}-${i}`} className="relative">
                      {e.href ? (
                        <Link href={e.href} className="block rounded-2xl border border-line bg-surface px-4 py-3 transition hover:border-line-strong">
                          {body}
                        </Link>
                      ) : (
                        <div className="rounded-2xl border border-line bg-surface px-4 py-3">{body}</div>
                      )}
                    </li>
                  );
                })}
              </ol>
            </section>
          ))}
        </div>
      )}
    </>
  );
}
