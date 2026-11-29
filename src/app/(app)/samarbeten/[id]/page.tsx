import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ConfirmButton } from "@/components/confirm-button";
import { Card, FormMessage, Narrow, PageHeader, SectionTitle } from "@/components/ui";
import { deleteTeammate } from "@/lib/actions/samarbeten";
import { requireProfile } from "@/lib/auth";
import { getNextMatch } from "@/lib/data/activity";
import { getTeammate } from "@/lib/data/samarbeten";
import { todayISO } from "@/lib/dates";
import { PLAY_STATUS, teammateMeta, teammateTitle, type PlayStatus, type TryContext } from "@/lib/samarbeten";
import { TeammateForm } from "../teammate-form";
import { ContextToggle, ShirtBadge } from "@/components/team-plays";
import { AddPlayForm } from "./add-play-form";
import { PlayCard } from "./play-card";

export const metadata: Metadata = { title: "Medspelare" };

export default async function TeammatePage({ params, searchParams }: PageProps<"/samarbeten/[id]">) {
  await requireProfile();
  const { id } = await params;
  const sp = await searchParams;
  const [teammate, nextMatch] = await Promise.all([getTeammate(id), getNextMatch()]);
  if (!teammate) notFound();
  const title = teammateTitle(teammate);

  if (sp.redigera) {
    return (
      <Narrow>
        <PageHeader back={{ href: `/samarbeten/${id}`, label: title }} crumb="Redigera" title="Redigera medspelare" />
        <TeammateForm
          defaults={{
            id: teammate.id,
            shirt_number: teammate.shirt_number,
            name: teammate.name,
            position: teammate.position,
            handedness: teammate.handedness,
            role: teammate.role,
          }}
        />
        <form action={deleteTeammate} className="mt-8 border-t border-line pt-5">
          <input type="hidden" name="id" value={teammate.id} />
          <ConfirmButton
            message={`Ta bort ${title} och alla samarbeten med hen?`}
            className="text-sm font-semibold text-danger hover:underline"
          >
            Ta bort medspelaren och alla samarbeten
          </ConfirmButton>
        </form>
      </Narrow>
    );
  }

  // Är det match idag loggar vi som match, annars som träning – går att byta.
  const context: TryContext =
    sp.i === "match" || sp.i === "training" ? sp.i : nextMatch?.match_date === todayISO() ? "match" : "training";
  const ctxHref = (c: TryContext) => `/samarbeten/${id}?i=${c}`;

  const groups = (["works", "testing"] as PlayStatus[]).map((s) => ({
    status: s,
    plays: teammate.plays.filter((p) => p.status === s),
  }));
  const dropped = teammate.plays.filter((p) => p.status === "dropped");
  const active = groups.some((g) => g.plays.length > 0);

  return (
    <>
      <PageHeader
        back={{ href: context === "match" ? "/samarbeten?i=match" : "/samarbeten", label: "Samarbeten" }}
        crumb={title}
        title={
          <span className="flex items-center gap-3">
            <ShirtBadge number={teammate.shirt_number} name={teammate.name} size="lg" />
            <span className="min-w-0">{teammate.name ?? `Nummer ${teammate.shirt_number}`}</span>
          </span>
        }
        subtitle={teammateMeta(teammate) || undefined}
        action={
          <Link
            href={`/samarbeten/${id}?redigera=1`}
            className="shrink-0 text-sm font-semibold text-muted hover:text-text"
          >
            Redigera
          </Link>
        }
      />

      {sp.ny && (
        <div className="mb-5">
          <FormMessage success="Medspelaren är tillagd. Testa samarbetena på träning och match – och logga hur det går." />
        </div>
      )}

      {active && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-muted">Var testar du?</p>
          <ContextToggle current={context} hrefFor={ctxHref} />
        </div>
      )}

      <div className="mt-6 grid gap-8 lg:grid-cols-2 lg:items-start lg:gap-6">
        {groups.map(
          ({ status, plays }) =>
            plays.length > 0 && (
              <section key={status}>
                <SectionTitle>
                  {PLAY_STATUS[status].label} <span className="text-faint">({plays.length})</span>
                </SectionTitle>
                <p className="-mt-1 mb-3 text-sm text-muted">{PLAY_STATUS[status].hint}</p>
                <div className="grid gap-3">
                  {plays.map((p) => (
                    <PlayCard key={p.id} play={p} context={context} teammateLabel={title} />
                  ))}
                </div>
              </section>
            ),
        )}
      </div>

      <SectionTitle>Lägg till samarbete</SectionTitle>
      <Card className="lg:max-w-2xl">
        <AddPlayForm teammateId={teammate.id} />
      </Card>

      {dropped.length > 0 && (
        <details className="glass group mt-8 rounded-[var(--radius-card)] border">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-3 p-4">
            <span>
              <span className="block font-semibold">Borttagna ({dropped.length})</span>
              <span className="block text-sm text-muted">Funkade inte med {title} – sparas som minne.</span>
            </span>
            <span aria-hidden className="text-muted group-open:rotate-180">
              ⌄
            </span>
          </summary>
          <div className="grid gap-3 border-t border-line p-4 lg:grid-cols-2 lg:items-start">
            {dropped.map((p) => (
              <PlayCard key={p.id} play={p} context={context} teammateLabel={title} />
            ))}
          </div>
        </details>
      )}
    </>
  );
}
