import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { ConfirmButton } from "@/components/confirm-button";
import { PlayChip, ShirtBadge } from "@/components/team-plays";
import { Badge, Card, EmptyState, FormMessage, PageHeader, SectionTitle, buttonClass, cx } from "@/components/ui";
import { deleteGroup, regenerateInviteCode, removeMember, resolveFeedback } from "@/lib/actions/lag";
import { requireProfile } from "@/lib/auth";
import { getCoachGroup, getGroupOverview, getOpenFeedback } from "@/lib/data/lag";
import { relativeDay } from "@/lib/dates";
import { AREAS, type Area } from "@/lib/labels";
import { activityText, isActiveThisWeek, NEVER_SHARED, type OverviewRow } from "@/lib/lag";
import { InviteCode } from "./invite-card";
import { RenameGroupForm } from "./rename-group-form";

export const metadata: Metadata = { title: "Grupp" };

export default async function GroupPage({ params, searchParams }: PageProps<"/tranare/[id]">) {
  const { profile } = await requireProfile();
  if (profile.role !== "coach") redirect("/profil/lag");
  const { id } = await params;
  const { ny } = await searchParams;
  const group = await getCoachGroup(id);
  if (!group) notFound();

  const players = await getGroupOverview(id);
  const feedback = await getOpenFeedback(id, players);
  const sharing = players.filter((p) => p.share_activity);
  const active = sharing.filter((p) => isActiveThisWeek(p)).length;

  return (
    <>
      <PageHeader
        back={{ href: "/tranare", label: "Mina lag" }}
        crumb={group.name}
        eyebrow="Tränare"
        title={group.name}
        subtitle={
          players.length === 0
            ? "Ingen har gått med än."
            : `${players.length} spelare${sharing.length ? ` · ${active} av ${sharing.length} aktiva den här veckan` : ""}`
        }
      />

      {ny && (
        <div className="mb-5">
          <FormMessage success="Gruppen är skapad. Dela koden med spelarna – de skriver in den under Profil → Mina lag." />
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)] lg:items-start">
        <div className="min-w-0">
          {feedback.length > 0 && (
            <>
              <SectionTitle>Vill ha återkoppling</SectionTitle>
              <div className="mb-8 grid gap-2">
                {feedback.map((f) => (
                  <Card key={f.id} className="flex flex-wrap items-start gap-3 !border-amber/35 !py-4">
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold">
                        {f.display_name}{" "}
                        <span className="text-sm font-normal text-faint">· {relativeDay(f.created_at.slice(0, 10)).toLowerCase()}</span>
                      </p>
                      {f.message && <p className="mt-1 text-[15px] text-muted">”{f.message}”</p>}
                    </div>
                    <form action={resolveFeedback}>
                      <input type="hidden" name="id" value={f.id} />
                      <input type="hidden" name="group_id" value={id} />
                      <button type="submit" className={buttonClass("secondary", "sm")}>
                        Klart
                      </button>
                    </form>
                  </Card>
                ))}
              </div>
            </>
          )}

          <SectionTitle>Spelare</SectionTitle>
          {players.length === 0 ? (
            <EmptyState
              title="Väntar på spelare"
              text="När en spelare går med med koden syns hen här, med det hen valt att dela."
            />
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
              {players.map((p) => (
                <PlayerCard key={p.user_id} player={p} groupId={id} />
              ))}
            </div>
          )}
        </div>

        <div className="min-w-0">
          <SectionTitle>Bjud in spelare</SectionTitle>
          <Card className="grid gap-4">
            <InviteCode code={group.invite_code} groupName={group.name} />
            <p className="text-sm text-muted">
              Spelaren skriver in koden under <strong className="text-text">Profil → Mina lag</strong> och väljer själv
              vad du får se. {NEVER_SHARED}
            </p>
            <form action={regenerateInviteCode}>
              <input type="hidden" name="id" value={id} />
              <ConfirmButton
                message="Skapa en ny kod? Den gamla slutar fungera. Spelare som redan är med påverkas inte."
                className={buttonClass("ghost", "sm", "!px-0")}
              >
                Skapa ny kod
              </ConfirmButton>
            </form>
          </Card>

          <details className="group mt-6 glass rounded-[var(--radius-card)] border">
            <summary className="cursor-pointer list-none p-5 font-semibold">
              Inställningar <span className="float-right text-faint group-open:rotate-180">⌄</span>
            </summary>
            <div className="grid gap-5 border-t border-line p-5">
              <RenameGroupForm id={id} name={group.name} />
              <form action={deleteGroup} className="border-t border-line pt-5">
                <input type="hidden" name="id" value={id} />
                <ConfirmButton
                  message={`Radera ${group.name}? Spelarna lämnar gruppen automatiskt. Deras egen data påverkas inte.`}
                  className={buttonClass("danger", "md")}
                >
                  Radera gruppen
                </ConfirmButton>
              </form>
            </div>
          </details>
        </div>
      </div>
    </>
  );
}

function PlayerCard({ player: p, groupId }: { player: OverviewRow; groupId: string }) {
  const active = isActiveThisWeek(p);
  return (
    <Card className="grid gap-4">
      <div className="flex items-start gap-3">
        <span
          aria-hidden
          className={cx(
            "mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full",
            active === null ? "bg-line-strong" : active ? "bg-lime shadow-[0_0_10px] shadow-lime/60" : "bg-amber/70",
          )}
        />
        <div className="min-w-0 flex-1">
          <p className="truncate text-[17px] font-bold">{p.display_name}</p>
          <p className={cx("text-sm", p.share_activity ? "text-muted" : "text-faint")}>{activityText(p)}</p>
          {p.share_activity && p.has_week_plan && <p className="text-sm text-faint">Har planerat veckan</p>}
        </div>
      </div>

      <div>
        <p className="mb-1 text-xs font-semibold uppercase tracking-[0.12em] text-faint">Fokus</p>
        {!p.focus ? (
          <p className="text-sm text-faint">Delar inte sitt fokus</p>
        ) : !p.focus.main && p.focus.complements.length === 0 ? (
          <p className="text-sm text-faint">Inget fokus valt</p>
        ) : (
          <ul className="grid gap-1 text-[15px]">
            {p.focus.main && (
              <li className="font-semibold">
                {p.focus.main.title}{" "}
                <Badge tone="lime" className="ml-1 align-middle">
                  {AREAS[p.focus.main.area as Area] ?? "Huvudfokus"}
                </Badge>
              </li>
            )}
            {p.focus.complements.map((c) => (
              <li key={c.title} className="text-muted">
                {c.title}
              </li>
            ))}
          </ul>
        )}
      </div>

      <div>
        <p className="mb-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-faint">Samarbeten</p>
        {!p.plays ? (
          <p className="text-sm text-faint">Delar inte sina samarbeten</p>
        ) : p.plays.length === 0 ? (
          <p className="text-sm text-faint">Inga samarbeten än</p>
        ) : (
          <ul className="grid gap-2.5">
            {p.plays.map((t, i) => (
              <li key={i} className="flex items-start gap-2.5">
                <ShirtBadge number={t.shirt_number} name={t.name} size="sm" />
                <div className="min-w-0">
                  <p className="text-sm font-semibold">
                    {[t.shirt_number !== null ? `#${t.shirt_number}` : null, t.name].filter(Boolean).join(" ")}
                    {(t.position || t.role) && (
                      <span className="font-normal text-faint"> · {[t.position, t.role].filter(Boolean).join(", ")}</span>
                    )}
                  </p>
                  <div className="mt-1 flex flex-wrap gap-1.5">
                    {t.plays.map((pl) => (
                      <PlayChip key={pl.name} name={pl.name} status={pl.status} />
                    ))}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <details className="group">
        <summary className="cursor-pointer list-none text-sm text-faint hover:text-muted">
          Med sedan {relativeDay(p.joined_at.slice(0, 10)).toLowerCase()} · Hantera
        </summary>
        <form action={removeMember} className="mt-3">
          <input type="hidden" name="group_id" value={groupId} />
          <input type="hidden" name="user_id" value={p.user_id} />
          <ConfirmButton
            message={`Ta bort ${p.display_name} ur gruppen? Spelarens egen data påverkas inte.`}
            className={buttonClass("danger", "sm")}
          >
            Ta bort ur gruppen
          </ConfirmButton>
        </form>
      </details>
    </Card>
  );
}
