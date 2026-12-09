import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getSituation } from "@/content/situationer";
import { FocusBadges } from "@/components/focus";
import { SubmitButton } from "@/components/submit-button";
import { Badge, ButtonLink, Card, PageHeader, SectionTitle } from "@/components/ui";
import { quickStartTraining } from "@/lib/actions/activity";
import { promoteFocus } from "@/lib/actions/plan";
import { requireProfile } from "@/lib/auth";
import { getSessionsForFocus } from "@/lib/data/activity";
import { getActiveFocus, getFocus } from "@/lib/data/plan";
import { formatDate, weeksSince } from "@/lib/dates";
import { OUTCOMES, type Outcome } from "@/lib/labels";
import { EndFocusForm, FocusEditForm } from "./focus-edit";

export const metadata: Metadata = { title: "Fokus" };

export default async function FocusPage({ params, searchParams }: PageProps<"/plan/fokus/[id]">) {
  await requireProfile();
  const { id } = await params;
  const { ny } = await searchParams;
  const focus = await getFocus(id);
  if (!focus) notFound();
  const [sessions, { complements }] = await Promise.all([getSessionsForFocus(id), getActiveFocus()]);
  const situation = getSituation(focus.situation_slug);
  const active = !focus.ended_at;
  const weeks = weeksSince(focus.started_on);
  const counts = (["yes", "partly", "no"] as Outcome[]).map((o) => ({
    o,
    n: sessions.filter((s) => s.outcome === o).length,
  }));
  const reflections = sessions.filter((s) => s.reflection).slice(0, 5);

  return (
    <>
      <PageHeader
        back={{ href: active ? "/plan" : "/historik", label: active ? "Plan" : "Historik" }}
        crumb={active ? "Fokusområde" : "Avslutat fokus"}
        eyebrow={!active ? "Avslutat fokus" : focus.level === "main" ? "Huvudfokus" : "Kompletterande fokus"}
        title={focus.title}
      />

      {ny && active && (
        <Card className="!border-lime/40">
          <p role="status" className="font-semibold text-lime">
            ✓ {focus.level === "main" ? "Ditt huvudfokus är sparat." : "Ditt fokus är sparat."}
          </p>
          <p className="mt-1 text-sm text-muted">Du hittar det på startsidan och när du väljer fokus på träningen.</p>
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            <ButtonLink href="/hem">Klart – till startsidan</ButtonLink>
            {complements.length < 3 && (
              <ButtonLink href="/plan/fokus/ny?niva=complement" variant="secondary">
                Lägg till kompletterande fokus
              </ButtonLink>
            )}
          </div>
          {complements.length < 3 && (
            <p className="mt-2 text-xs text-faint">
              {complements.length === 0
                ? "Frivilligt – upp till tre saker vid sidan av huvudfokuset."
                : `Frivilligt – du har ${complements.length} av 3.`}
            </p>
          )}
        </Card>
      )}

      <div className="mb-6 mt-4 flex flex-wrap items-center gap-2">
        <FocusBadges focus={focus} />
        <Badge>
          Sedan {formatDate(focus.started_on, { day: "numeric", month: "short", year: "numeric" })}
          {weeks > 0 && ` · ${weeks} v`}
        </Badge>
        {focus.review_on && active && <Badge tone="sky">Utvärdera {formatDate(focus.review_on)}</Badge>}
      </div>

      <Card className="grid gap-4">
        {(
          [
            ["VAD", focus.what],
            ["HUR", focus.how],
            ["VARFÖR", focus.why],
          ] as const
        ).map(([label, value]) => (
          <div key={label}>
            <p className="text-xs font-bold tracking-[0.14em] text-lime">{label}</p>
            <p className="mt-1 whitespace-pre-line text-[15px]">
              {value || <span className="text-faint">Inte ifyllt än.</span>}
            </p>
          </div>
        ))}
        {situation && (
          <Link href={`/situationer/${situation.slug}`} className="text-sm font-semibold text-muted hover:text-text">
            Från situationsbanken: {situation.title} →
          </Link>
        )}
      </Card>

      {active && (
        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          <form action={quickStartTraining}>
            <input type="hidden" name="focus_area_id" value={focus.id} />
            <input type="hidden" name="focus_title" value={focus.title} />
            <input type="hidden" name="situation_slug" value={focus.situation_slug ?? ""} />
            <input type="hidden" name="intention" value={focus.how ?? ""} />
            <SubmitButton className="w-full" pendingText="Startar…">
              Använd på träningen idag
            </SubmitButton>
          </form>
          {focus.level === "complement" && (
            <form action={promoteFocus}>
              <input type="hidden" name="id" value={focus.id} />
              <SubmitButton variant="secondary" className="w-full">
                Gör till huvudfokus
              </SubmitButton>
            </form>
          )}
        </div>
      )}

      <SectionTitle>På träningen</SectionTitle>
      {sessions.length === 0 ? (
        <p className="text-sm text-muted">Inga träningar med det här fokuset än.</p>
      ) : (
        <Card>
          <p className="text-sm text-muted">
            {sessions.length} {sessions.length === 1 ? "träning" : "träningar"}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {counts.map(({ o, n }) => (
              <Badge key={o} tone={OUTCOMES[o].tone}>
                {OUTCOMES[o].label}: {n}
              </Badge>
            ))}
          </div>
          {reflections.length > 0 && (
            <ul className="mt-4 grid gap-3 border-t border-line pt-4">
              {reflections.map((s) => (
                <li key={s.id}>
                  <p className="text-xs text-faint">{formatDate(s.session_date, { weekday: "short", day: "numeric", month: "short" })}</p>
                  <p className="text-[15px]">{s.reflection}</p>
                </li>
              ))}
            </ul>
          )}
        </Card>
      )}

      {active ? (
        <>
          <details className="group mt-8 rounded-[var(--radius-card)] border border-line bg-surface">
            <summary className="cursor-pointer list-none p-5 font-semibold">
              Redigera fokus <span className="float-right text-muted group-open:rotate-180">⌄</span>
            </summary>
            <div className="border-t border-line p-5">
              <FocusEditForm focus={focus} />
            </div>
          </details>
          <details className="group mt-3 rounded-[var(--radius-card)] border border-line bg-surface">
            <summary className="cursor-pointer list-none p-5 font-semibold">
              Avsluta fokus <span className="float-right text-muted group-open:rotate-180">⌄</span>
            </summary>
            <div className="border-t border-line p-5">
              <EndFocusForm id={focus.id} />
            </div>
          </details>
        </>
      ) : (
        <>
          <SectionTitle>Avslutat {formatDate(focus.ended_at!.slice(0, 10), { day: "numeric", month: "long", year: "numeric" })}</SectionTitle>
          <Card>
            <p className="whitespace-pre-line text-[15px]">
              {focus.end_reflection || <span className="text-faint">Ingen avslutande reflektion.</span>}
            </p>
          </Card>
        </>
      )}
    </>
  );
}
