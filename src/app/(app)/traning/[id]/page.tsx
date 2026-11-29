import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getSituation } from "@/content/situationer";
import { ConfirmButton } from "@/components/confirm-button";
import { Badge, PageHeader, SectionTitle } from "@/components/ui";
import { deleteTraining } from "@/lib/actions/activity";
import { requireProfile } from "@/lib/auth";
import { getCustomSituation, getTrainingSession } from "@/lib/data/activity";
import { getPlay } from "@/lib/data/samarbeten";
import { formatDate, formatDateLong } from "@/lib/dates";
import { TRAINING_CONTENT } from "@/lib/labels";
import { teammateTitle } from "@/lib/samarbeten";
import { SessionFinish } from "./finish-form";

export const metadata: Metadata = { title: "Dagens fokus" };

export default async function TrainingSessionPage({ params, searchParams }: PageProps<"/traning/[id]">) {
  await requireProfile();
  const { id } = await params;
  const session = await getTrainingSession(id);
  if (!session) notFound();
  const situation = getSituation(session.situation_slug);
  const [custom, play] = await Promise.all([
    session.custom_situation_id ? getCustomSituation(session.custom_situation_id) : null,
    session.teammate_play_id ? getPlay(session.teammate_play_id) : null,
  ]);
  const questions = situation?.questions ?? custom?.questions ?? [];
  const done = Boolean(session.outcome);

  return (
    <>
      <PageHeader
        back={{ href: "/traning", label: "Träning" }}
        crumb={done ? `Träning ${formatDate(session.session_date)}` : "Dagens fokus"}
        eyebrow={formatDateLong(session.session_date)}
        title={done ? "Min träning" : "Mitt fokus idag"}
      />

      <div className="glass relative overflow-hidden rounded-[var(--radius-card)] border !border-lime/40 p-6">
        <div aria-hidden className="absolute -right-12 -top-12 h-40 w-40 rounded-full border-[18px] border-lime/10" />
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-lime">{done ? "Fokus" : "Pågår"}</p>
        <p className="mt-1 font-display text-3xl font-extrabold uppercase leading-[0.95]">{session.focus_title}</p>
        {session.intention && (
          <p className="mt-3 text-[17px] leading-relaxed">
            <span className="text-xs font-bold tracking-[0.14em] text-lime">HUR · </span>
            {session.intention}
          </p>
        )}
        {session.content_tags.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {session.content_tags.map((t) => (
              <Badge key={t}>{TRAINING_CONTENT[t] ?? t}</Badge>
            ))}
          </div>
        )}
      </div>

      {play?.teammate && (
        <Link
          href={`/samarbeten/${play.teammate.id}`}
          className="mt-3 flex items-center justify-between gap-3 rounded-2xl border border-sky/30 bg-sky-soft px-4 py-3 text-sm"
        >
          <span>
            Samarbete med <span className="font-semibold">{teammateTitle(play.teammate)}</span>.{" "}
            <span className="text-muted">
              {done ? "Utvärderingen är sparad som ett försök." : "När du utvärderar sparas det som ett försök."}
            </span>
          </span>
          <span aria-hidden className="text-sky">
            →
          </span>
        </Link>
      )}

      {!done && (
        <p className="mt-3 text-sm text-muted">
          Du kan stänga sidan när du vill. Ditt fokus finns kvar under Träning tills du har utvärderat.
        </p>
      )}

      {questions.length > 0 && (
        <>
          <SectionTitle>{done ? "Frågor att fundera på" : "Under träningen – fundera på"}</SectionTitle>
          <ul className="grid gap-2">
            {questions.slice(0, 4).map((q) => (
              <li key={q} className="flex gap-2 rounded-2xl border border-line bg-surface px-4 py-3 text-[15px]">
                <span aria-hidden className="text-lime">
                  ?
                </span>
                {q}
              </li>
            ))}
          </ul>
        </>
      )}

      {situation && (
        <details className="group mt-3 rounded-2xl border border-line bg-surface">
          <summary className="cursor-pointer list-none px-4 py-3 text-sm font-semibold text-muted">
            Möjliga handlingar (inspiration) <span className="float-right group-open:rotate-180">⌄</span>
          </summary>
          <ul className="grid gap-1.5 border-t border-line px-4 py-3 text-sm">
            {situation.examples.map((e) => (
              <li key={e}>· {e}</li>
            ))}
          </ul>
        </details>
      )}

      {session.focus_area_id && (
        <Link href={`/plan/fokus/${session.focus_area_id}`} className="mt-3 inline-block text-sm font-semibold text-muted hover:text-text">
          Se hela fokusområdet →
        </Link>
      )}

      <SessionFinish
        session={{ id: session.id, outcome: session.outcome, reflection: session.reflection, intention: session.intention }}
        startOpen={(await searchParams).utvardera === "1"}
      />

      {done && (
        <form action={deleteTraining} className="mt-8 text-center">
          <input type="hidden" name="id" value={session.id} />
          <ConfirmButton message="Ta bort den här träningen?" className="text-sm text-faint hover:text-danger">
            Ta bort den här träningen
          </ConfirmButton>
        </form>
      )}
    </>
  );
}
