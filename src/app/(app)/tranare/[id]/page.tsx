import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { ConfirmButton } from "@/components/confirm-button";
import { PlayChip, ShirtBadge } from "@/components/team-plays";
import { Badge, Card, EmptyState, FormMessage, PageHeader, SectionTitle, buttonClass, cx } from "@/components/ui";
import { deleteGroup, regenerateInviteCode, removeMember } from "@/lib/actions/lag";
import { requireProfile } from "@/lib/auth";
import { getCoachGroup, getGroupFeedback, getGroupOverview, type CoachFeedback } from "@/lib/data/lag";
import { relativeDay } from "@/lib/dates";
import { AREAS, type Area } from "@/lib/labels";
import { activityText, isActiveThisWeek, type OverviewRow } from "@/lib/lag";
import { FeedbackReplyForm } from "./feedback-reply-form";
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
  const { open: feedback, history } = await getGroupFeedback(id, players);
  const sharing = players.filter((p) => p.share_activity);
  const active = sharing.filter((p) => isActiveThisWeek(p)).length;

  return (
    <>
      <PageHeader
        back={{ href: "/tranare", label: "Mina lag" }}
        crumb={group.name}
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
                  <Card key={f.id} className="grid gap-3 !border-amber/35 !py-4">
                    <div className="min-w-0">
                      <p className="font-semibold">
                        {f.display_name}{" "}
                        <span className="text-sm font-normal text-faint">· {relativeDay(f.created_at.slice(0, 10)).toLowerCase()}</span>
                      </p>
                      {f.message && <p className="mt-1 text-[15px] text-muted">”{f.message}”</p>}
                    </div>
                    <FeedbackReplyForm id={f.id} groupId={id} name={f.display_name} allowDone />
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
                <PlayerCard key={p.user_id} player={p} groupId={id} feedback={history.get(p.user_id) ?? []} />
              ))}
            </div>
          )}
        </div>

        <div className="min-w-0">
          <SectionTitle>Bjud in spelare</SectionTitle>
          <Card className="grid gap-4">
            <InviteCode code={group.invite_code} groupName={group.name} />
            <p className="text-sm text-muted">
              Spelaren skriver in koden under <strong className="text-text">Profil → Mina lag</strong>.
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

function PlayerCard({ player: p, groupId, feedback }: { player: OverviewRow; groupId: string; feedback: CoachFeedback[] }) {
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

      {feedback.length > 0 && <FeedbackHistory items={feedback} groupId={groupId} />}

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

/** Tidigare återkoppling till spelaren: tre senaste, resten bakom "Visa n till". */
function FeedbackHistory({ items, groupId }: { items: CoachFeedback[]; groupId: string }) {
  const shown = items.slice(0, 3);
  const rest = items.slice(3);
  return (
    <div>
      <p className="mb-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-faint">Återkoppling</p>
      <ul className="grid gap-2">
        {shown.map((f) => (
          <FeedbackItem key={f.id} f={f} groupId={groupId} />
        ))}
      </ul>
      {rest.length > 0 && (
        <details className="group mt-2">
          <summary className="cursor-pointer list-none text-sm font-semibold text-muted hover:text-text">
            Visa {rest.length} till
          </summary>
          <ul className="mt-2 grid gap-2">
            {rest.map((f) => (
              <FeedbackItem key={f.id} f={f} groupId={groupId} />
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}

function FeedbackItem({ f, groupId }: { f: CoachFeedback; groupId: string }) {
  return (
    <li className="rounded-2xl border border-line bg-white/[0.03] p-3 text-sm">
      <p className="text-xs text-faint">{relativeDay(f.created_at.slice(0, 10))}</p>
      <p className="mt-0.5">{f.message ? `”${f.message}”` : "Bad om återkoppling"}</p>
      {f.reply ? (
        <p className="mt-1.5 text-muted">
          <span className="font-semibold text-text">Ditt svar:</span> {f.reply}
        </p>
      ) : (
        <p className="mt-1.5 text-faint">Klar utan svar</p>
      )}
      <details className="group mt-1.5">
        <summary className="cursor-pointer list-none text-sm font-semibold text-muted hover:text-text">
          {f.reply ? "Ändra svar" : "Svara"}
        </summary>
        <div className="mt-2">
          <FeedbackReplyForm id={f.id} groupId={groupId} name={f.display_name} defaultReply={f.reply} />
        </div>
      </details>
    </li>
  );
}
