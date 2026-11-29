import type { Metadata } from "next";
import Link from "next/link";
import { getCategory, getSituation, pickInspiration, situationsFor } from "@/content/situationer";
import { NudgeCard } from "@/components/nudge-card";
import { ActivityTabs } from "@/components/plan-tabs";
import { Badge, ButtonLink, FormMessage, ListLink, PageHeader, SectionTitle, TwoCol } from "@/components/ui";
import { playerContext, requireProfile } from "@/lib/auth";
import { getDismissals, getOpenSessionToday, getRecentSessions, getWeekPlan } from "@/lib/data/activity";
import { getActiveFocus } from "@/lib/data/plan";
import { getActivePlays } from "@/lib/data/samarbeten";
import { relativeDay, todayISO } from "@/lib/dates";
import { AREAS, OUTCOMES, areaForCategory, type Area, type Outcome } from "@/lib/labels";
import { computeNudges } from "@/lib/nudges";
import { PLAY_STATUS, teammateTitle } from "@/lib/samarbeten";
import { TrainingPicker, type PickOption } from "./training-picker";

export const metadata: Metadata = { title: "Träning" };

const ALWAYS = [
  "ta-fler-initiativ",
  "kommunicera-tydligare",
  "aktiv-mellan-situationerna",
  "behalla-koncentrationen",
  "reagera-efter-misstag",
  "hjalpa-medspelare",
];

export default async function TrainingPage({ searchParams }: PageProps<"/traning">) {
  const { profile } = await requireProfile();
  const { klar, stangd, byt } = await searchParams;
  const [{ main, complements }, week, sessions, open, dismissals, plays] = await Promise.all([
    getActiveFocus(),
    getWeekPlan(),
    getRecentSessions(12),
    getOpenSessionToday(),
    getDismissals(),
    getActivePlays(),
  ]);

  const options: PickOption[] = [];
  const focusById = new Map([main, ...complements].filter(Boolean).map((f) => [f!.id, f!]));

  for (const item of week?.items ?? []) {
    const f = item.focus_area_id ? focusById.get(item.focus_area_id) : undefined;
    const s = getSituation(item.situation_slug);
    options.push({
      key: `w-${item.id}`,
      group: "week",
      title: item.title,
      area: f?.area ?? (s ? areaForCategory(s.category) : undefined),
      focus_area_id: item.focus_area_id,
      situation_slug: item.situation_slug,
      custom_situation_id: item.custom_situation_id,
      how: item.how ?? f?.how,
    });
  }
  const inWeek = new Set((week?.items ?? []).map((i) => i.focus_area_id).filter(Boolean));
  for (const f of [main, ...complements]) {
    if (!f || inWeek.has(f.id)) continue;
    options.push({
      key: `f-${f.id}`,
      group: "focus",
      title: f.title,
      subtitle: `${f.level === "main" ? "Huvudfokus" : "Kompletterande"} · ${AREAS[f.area as Area]}`,
      area: f.area,
      focus_area_id: f.id,
      situation_slug: f.situation_slug,
      how: f.how,
    });
  }
  // Samarbeten: det som testas först, sedan det som redan funkar.
  for (const p of [...plays].sort((a, b) => Number(a.status === "works") - Number(b.status === "works"))) {
    const who = teammateTitle(p.teammate);
    options.push({
      key: `p-${p.id}`,
      group: "play",
      title: `${p.name} med ${who}`,
      subtitle: `Samarbete · ${PLAY_STATUS[p.status].label}`,
      area: "attack",
      teammate_play_id: p.id,
      how: p.note,
    });
  }
  const today = todayISO();
  const pool = situationsFor(playerContext(profile)).filter((s) => !["mentalt", "beteende"].includes(s.category));
  for (const s of pickInspiration(pool, `${profile.id}-${today}-traning`, pool.length)) {
    const side = getCategory(s.category)?.side;
    options.push({
      key: `s-${s.slug}`,
      group: "situation",
      title: s.title,
      subtitle: getCategory(s.category)?.label,
      area: areaForCategory(s.category),
      categorySide: side,
      category: s.category,
      transition: s.category === "anfall-andrafas" || s.category === "forsvar-hemjobb",
      physical: s.category === "fysiskt",
      situation_slug: s.slug,
    });
  }
  for (const slug of ALWAYS) {
    const s = getSituation(slug);
    if (s) options.push({ key: `a-${slug}`, group: "always", title: s.title, area: "mental", situation_slug: slug });
  }

  const nudge = computeNudges({ sessions, main, complements, dismissals, today }).find(
    (n) => n.kind === "focus-not-working",
  );
  const history = sessions.filter((s) => s.id !== open?.id).slice(0, 5);

  return (
    <>
      <ActivityTabs active="traning" />
      <PageHeader eyebrow="Träning" title="Vad utvecklar du idag?" />

      {(klar || stangd || byt) && (
        <div className="mb-6">
          <FormMessage
            success={
              klar
                ? "Sparat. Bra jobbat – varje träning med ett medvetet fokus räknas."
                : stangd
                  ? "Ditt fokus för idag finns kvar under Pågående träning. Utvärdera när träningen är slut."
                  : "Välj ett nytt fokus för dagens träning."
            }
          />
        </div>
      )}

      <TwoCol
        main={
          <>
            {open ? (
              <Link
                href={`/traning/${open.id}`}
                className="glass mb-8 block rounded-[var(--radius-card)] border !border-lime/40 !bg-lime-soft p-5 transition hover:brightness-110"
              >
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-lime">Pågående träning</p>
                <p className="mt-1 font-display text-2xl font-bold uppercase leading-tight">{open.focus_title}</p>
                {open.intention && <p className="mt-1 text-sm text-muted">{open.intention}</p>}
                <p className="mt-3 text-sm font-semibold">Efter träningen: hur gick det? →</p>
              </Link>
            ) : (
              <p className="mb-6 border-l-2 border-lime pl-4 text-[15px] leading-relaxed text-muted">
                Du kan inte alltid styra vilka situationer som uppstår. Men du kan påverka hur du väljer att delta,
                tänka och agera.
              </p>
            )}

            {nudge && (
              <div className="mb-8">
                <NudgeCard nudge={nudge} />
              </div>
            )}

            {!open && <TrainingPicker options={options} />}

            {open && (
              <ButtonLink href={`/traning/${open.id}`} size="lg" className="w-full">
                Öppna dagens fokus
              </ButtonLink>
            )}
          </>
        }
        side={
          history.length > 0 && (
            <>
              <SectionTitle
                action={
                  <Link href="/historik?visa=traning" className="text-sm font-semibold text-muted hover:text-text">
                    Alla
                  </Link>
                }
              >
                Senaste träningarna
              </SectionTitle>
              <div className="grid gap-2">
                {history.map((s) => (
                  <ListLink
                    key={s.id}
                    href={`/traning/${s.id}`}
                    title={s.focus_title}
                    meta={relativeDay(s.session_date, today)}
                    trailing={
                      s.outcome ? (
                        <Badge tone={OUTCOMES[s.outcome as Outcome].tone}>{OUTCOMES[s.outcome as Outcome].label}</Badge>
                      ) : (
                        <Badge>Ej reflekterad</Badge>
                      )
                    }
                  />
                ))}
              </div>
            </>
          )
        }
      />
    </>
  );
}
