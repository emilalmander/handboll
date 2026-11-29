import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { FocusBadges, MainFocusCard } from "@/components/focus";
import { ArrowRightIcon, BankIcon, MatchIcon, PlanIcon, TeamIcon, TrainingIcon } from "@/components/icons";
import { NudgeCard } from "@/components/nudge-card";
import { ButtonLink, Card, EmptyState, FormMessage, SectionTitle, TwoCol } from "@/components/ui";
import { requireProfile } from "@/lib/auth";
import {
  getDismissals,
  getNextMatch,
  getOpenSessionToday,
  getRecentSessions,
  getRecentUnreflectedMatch,
  getWeekPlan,
} from "@/lib/data/activity";
import { getActiveFocus, getIdentity, identityProgress } from "@/lib/data/plan";
import { daysBetween, isoWeekNumber, relativeDay, todayISO, weekStartISO } from "@/lib/dates";
import { computeNudges } from "@/lib/nudges";

export const metadata: Metadata = { title: "Hem" };

export default async function HomePage({ searchParams }: PageProps<"/hem">) {
  const { profile } = await requireProfile();
  if (profile.role === "coach") redirect("/tranare");
  const { vecka } = await searchParams;
  const today = todayISO();
  const [{ main, complements }, week, nextMatch, open, sessions, dismissals, unreflected, identity] = await Promise.all([
    getActiveFocus(),
    getWeekPlan(),
    getNextMatch(),
    getOpenSessionToday(),
    getRecentSessions(12),
    getDismissals(),
    getRecentUnreflectedMatch(),
    getIdentity(),
  ]);

  const nudge = computeNudges({ sessions, main, complements, dismissals, today })[0];
  const showReflectPrompt = unreflected && daysBetween(unreflected.match_date, today) <= 5;

  return (
    <>
      <h1 className="sr-only">Hem</h1>
      {vecka === "sparad" && (
        <div className="mb-4">
          <FormMessage success="Veckans fokus är sparat. Lycka till!" />
        </div>
      )}

      <TwoCol
        main={
          <>
      {/* ------------------------------------------------ Just nu: det man troligen vill göra */}
      {open ? (
        <div className="glass mb-3 rounded-[var(--radius-card)] border !border-lime/40 p-4">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-lime">Dagens träning</p>
          <p className="mt-1 text-[17px] font-bold leading-snug">{open.focus_title}</p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <ButtonLink href={`/traning/${open.id}?utvardera=1#utvardering`}>Utvärdera</ButtonLink>
            <ButtonLink href={`/traning/${open.id}`} variant="secondary">
              Visa fokus
            </ButtonLink>
          </div>
        </div>
      ) : nextMatch && daysBetween(today, nextMatch.match_date) <= 1 ? (
        <Link
          href={`/match/${nextMatch.id}`}
          className="glass mb-3 flex items-center justify-between gap-3 rounded-[var(--radius-card)] border !border-ember/40 p-4"
        >
          <span>
            <span className="block text-xs font-semibold uppercase tracking-[0.14em] text-ember">
              Match {relativeDay(nextMatch.match_date, today).toLowerCase()}
            </span>
            <span className="mt-1 block text-[17px] font-bold">{nextMatch.opponent} – din matchplan</span>
          </span>
          <ArrowRightIcon className="h-5 w-5 shrink-0 text-ember" />
        </Link>
      ) : showReflectPrompt ? (
        <Link
          href={`/match/${unreflected.id}/reflektion`}
          className="glass mb-3 flex items-center justify-between gap-3 rounded-2xl border !border-ember/30 !bg-ember-soft px-4 py-3 text-sm"
        >
          <span>
            Vill du reflektera över matchen mot <span className="font-semibold">{unreflected.opponent}</span>?{" "}
            <span className="text-muted">Frivilligt.</span>
          </span>
          <ArrowRightIcon className="h-4 w-4 shrink-0 text-ember" />
        </Link>
      ) : null}

      {/* ------------------------------------------------ Träning & Match */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4">
        <Link
          href={open ? `/traning/${open.id}` : "/traning"}
          className="tile-3d tile-lime group flex min-h-32 flex-col justify-between rounded-[var(--radius-card)] p-4 transition hover:-translate-y-0.5 hover:brightness-105 active:scale-[0.99] sm:min-h-40 sm:p-5"
        >
          <TrainingIcon className="h-7 w-7" />
          <div>
            <p className="font-display text-[28px] font-extrabold uppercase leading-none">Träning</p>
            <p className="mt-1 line-clamp-1 text-sm font-medium opacity-80">
              {open ? "Pågår idag" : "Välj dagens fokus"}
            </p>
          </div>
          <ArrowRightIcon className="absolute right-4 top-4 h-5 w-5 opacity-60 transition group-hover:translate-x-0.5" />
        </Link>
        <Link
          href={nextMatch ? `/match/${nextMatch.id}` : "/match"}
          className="tile-3d tile-ember group flex min-h-32 flex-col justify-between rounded-[var(--radius-card)] p-4 transition hover:-translate-y-0.5 hover:brightness-105 active:scale-[0.99] sm:min-h-40 sm:p-5"
        >
          <MatchIcon className="h-7 w-7" />
          <div>
            <p className="font-display text-[28px] font-extrabold uppercase leading-none">Match</p>
            <p className="mt-1 line-clamp-1 text-sm font-medium opacity-80">
              {nextMatch ? `${nextMatch.opponent} · ${relativeDay(nextMatch.match_date, today).toLowerCase()}` : "Gör din matchplan"}
            </p>
          </div>
          <ArrowRightIcon className="absolute right-4 top-4 h-5 w-5 opacity-60 transition group-hover:translate-x-0.5" />
        </Link>
      </div>

      {/* ------------------------------------------------ Små genvägar */}
      <nav aria-label="Genvägar" className="mt-3 grid grid-cols-3 gap-2 sm:gap-3">
        {[
          { href: "/samarbeten", label: "Samarbeten", Icon: TeamIcon, tone: "text-sky" },
          { href: "/plan", label: "Plan", Icon: PlanIcon, tone: "text-lime" },
          { href: "/situationer", label: "Situationer", Icon: BankIcon, tone: "text-amber" },
        ].map(({ href, label, Icon, tone }) => (
          <Link
            key={href}
            href={href}
            className="btn-glass flex flex-col items-center gap-1 rounded-2xl px-2 py-2.5 text-[12.5px] font-semibold transition hover:-translate-y-px sm:flex-row sm:gap-2 sm:px-3 sm:py-3 sm:text-sm"
          >
            <Icon className={`h-[22px] w-[22px] shrink-0 ${tone}`} />
            <span className="min-w-0 truncate">{label}</span>
          </Link>
        ))}
      </nav>

      {nudge && (
        <div className="mt-6">
          <NudgeCard nudge={nudge} />
        </div>
      )}

      {/* ------------------------------------------------ Fokus */}
      <SectionTitle
        action={
          <Link href="/plan" className="text-sm font-semibold text-muted hover:text-text">
            Plan
          </Link>
        }
      >
        Mitt fokus
      </SectionTitle>
      {main ? (
        <div className="grid gap-2">
          <MainFocusCard focus={main} href={`/plan/fokus/${main.id}`} />
          {complements.map((f) => (
            <Link
              key={f.id}
              href={`/plan/fokus/${f.id}`}
              className="glass flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 transition hover:!border-line-strong"
            >
              <span className="min-w-0 truncate font-semibold">{f.title}</span>
              <FocusBadges focus={{ area: f.area, approach: null }} />
            </Link>
          ))}
        </div>
      ) : (
        <EmptyState
          title="Vad vill du utveckla?"
          text="Välj ett huvudfokus – gärna med utgångspunkt i det du redan är bra på."
          action={<ButtonLink href="/plan/fokus/ny?niva=main">Välj huvudfokus</ButtonLink>}
        />
      )}

          </>
        }
        side={
          <>
      {/* ------------------------------------------------ Veckan */}
      <SectionTitle
        action={
          week && (
            <Link href="/vecka" className="text-sm font-semibold text-muted hover:text-text">
              Ändra
            </Link>
          )
        }
      >
        Vecka {isoWeekNumber(weekStartISO(today))}
      </SectionTitle>
      {week && week.items.length > 0 ? (
        <Card>
          <ul className="grid gap-3">
            {week.items.map((item) => (
              <li key={item.id} className="flex gap-3">
                <span aria-hidden className="mt-2 h-2 w-2 shrink-0 rounded-full bg-lime" />
                <span>
                  <span className="font-semibold">{item.title}</span>
                  {item.how && <span className="block text-sm text-muted">{item.how}</span>}
                </span>
              </li>
            ))}
          </ul>
          {week.intention && <p className="mt-4 border-t border-line pt-3 text-sm text-muted">{week.intention}</p>}
        </Card>
      ) : (
        <Card className="flex items-center justify-between gap-4">
          <div>
            <p className="font-semibold">Ingen veckoplan än</p>
            <p className="text-sm text-muted">Två minuter – välj en riktning.</p>
          </div>
          <ButtonLink href="/vecka" size="sm">
            Planera
          </ButtonLink>
        </Card>
      )}

      {identityProgress(identity) === 0 && (
        <Link
          href="/plan/identitet"
          className="glass mt-6 block rounded-[var(--radius-card)] border border-dashed !border-line-strong p-5 transition hover:!border-lime"
        >
          <p className="font-semibold">Vilken spelare vill du vara?</p>
          <p className="mt-1 text-sm text-muted">Fyll i din spelidentitet i små steg – när det passar dig. →</p>
        </Link>
      )}
          </>
        }
      />
    </>
  );
}
