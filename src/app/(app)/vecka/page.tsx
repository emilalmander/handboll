import type { Metadata } from "next";
import { getSituation } from "@/content/situationer";
import { PlanTabs } from "@/components/plan-tabs";
import { FormMessage, PageHeader } from "@/components/ui";
import { requireProfile } from "@/lib/auth";
import { getSessionsBetween, getWeekPlan } from "@/lib/data/activity";
import { getActiveFocus } from "@/lib/data/plan";
import { addDays, formatDate, isoWeekNumber, weekStartISO } from "@/lib/dates";
import { WeekPlanner, type PlannerOption } from "./week-planner";

export const metadata: Metadata = { title: "Veckans fokus" };

// Alltid användbara fokus om inga handbollssituationer dyker upp.
const ALWAYS = ["ta-fler-initiativ", "kommunicera-tydligare", "aktiv-mellan-situationerna"];

export default async function WeekPage({ searchParams }: PageProps<"/vecka">) {
  await requireProfile();
  const { tillagd } = await searchParams;
  const weekStart = weekStartISO();
  const lastWeekStart = addDays(weekStart, -7);
  const [plan, lastPlan, { main, complements }, lastSessions] = await Promise.all([
    getWeekPlan(weekStart),
    getWeekPlan(lastWeekStart),
    getActiveFocus(),
    getSessionsBetween(lastWeekStart, addDays(weekStart, -1)),
  ]);

  const options: PlannerOption[] = [];
  const seen = new Set<string>();
  const push = (o: PlannerOption, dedupe: string) => {
    if (seen.has(dedupe)) return;
    seen.add(dedupe);
    options.push(o);
  };

  // 1. Det som redan finns i veckans plan
  for (const item of plan?.items ?? []) {
    push(
      {
        key: `item-${item.id}`,
        title: item.title,
        focus_area_id: item.focus_area_id,
        situation_slug: item.situation_slug,
        custom_situation_id: item.custom_situation_id,
        how: item.how,
        selected: true,
      },
      item.focus_area_id ?? item.situation_slug ?? item.custom_situation_id ?? `t:${item.title}`,
    );
  }
  // 2. Långsiktiga fokusområden
  for (const f of [main, ...complements]) {
    if (!f) continue;
    push(
      {
        key: `focus-${f.id}`,
        title: f.title,
        subtitle: f.level === "main" ? "Huvudfokus" : undefined,
        focus_area_id: f.id,
        situation_slug: f.situation_slug,
        how: f.how,
        selected: !plan && f.level === "main",
      },
      f.id,
    );
  }
  // 3. Alltid möjligt
  for (const slug of ALWAYS) {
    const s = getSituation(slug);
    if (s) push({ key: `sit-${slug}`, title: s.title, situation_slug: slug }, slug);
  }

  const lastWithOutcome = lastSessions.filter((s) => s.outcome);
  const lookBackSummary =
    lastPlan || lastSessions.length > 0
      ? [
          lastPlan?.items.length ? `Fokus: ${lastPlan.items.map((i) => i.title).join(", ")}.` : null,
          lastSessions.length
            ? `${lastSessions.length} ${lastSessions.length === 1 ? "träning" : "träningar"}${
                lastWithOutcome.length
                  ? `, varav ${lastWithOutcome.filter((s) => s.outcome !== "no").length} där du fick arbeta med ditt fokus`
                  : ""
              }.`
            : null,
        ]
          .filter(Boolean)
          .join(" ")
      : null;

  return (
    <>
      <PlanTabs active="vecka" />
      <PageHeader
        eyebrow={`Vecka ${isoWeekNumber(weekStart)} · ${formatDate(weekStart)}–${formatDate(addDays(weekStart, 6))}`}
        title="Veckans fokus"
      />
      {tillagd && (
        <div className="mb-6">
          <FormMessage success="Tillagd i veckans fokus." />
        </div>
      )}
      <WeekPlanner
        weekStart={weekStart}
        options={options}
        intention={plan?.intention ?? null}
        lookBack={plan?.look_back ?? null}
        lookBackSummary={lookBackSummary}
      />
    </>
  );
}
