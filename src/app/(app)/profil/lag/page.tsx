import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ConfirmButton } from "@/components/confirm-button";
import { Badge, Card, FormMessage, PageHeader, SectionTitle, buttonClass } from "@/components/ui";
import { leaveGroup, withdrawFeedback } from "@/lib/actions/lag";
import { requireProfile } from "@/lib/auth";
import { getMyMemberships } from "@/lib/data/lag";
import { relativeDay } from "@/lib/dates";
import { SHARE_OPTIONS } from "@/lib/lag";
import { FeedbackForm, JoinGroupForm, SharingForm } from "./lag-forms";

export const metadata: Metadata = { title: "Mina lag" };

export default async function MyTeamsPage({ searchParams }: PageProps<"/profil/lag">) {
  const { profile } = await requireProfile();
  if (profile.role === "coach") redirect("/tranare");
  const sp = await searchParams;
  const code = typeof sp.kod === "string" ? sp.kod : "";
  const memberships = await getMyMemberships();
  const joined = memberships.find((m) => m.group_id === sp.med);

  return (
    <>
      <PageHeader
        back={{ href: "/profil", label: "Profil" }}
        title="Mina lag"
        subtitle="Gå med i ditt lag med tränarens kod. Du väljer själv vad tränaren ser – och kan ändra det när som helst."
      />

      {joined && (
        <div className="mb-5">
          <FormMessage success={`Du är med i ${joined.group_name}.`} />
        </div>
      )}
      {sp.lamnat && (
        <div className="mb-5">
          <FormMessage success="Du har lämnat gruppen. Tränaren ser inte längre något av det du delade." />
        </div>
      )}

      {memberships.map((m) => {
        const shared = SHARE_OPTIONS.filter((o) => m[o.key]).map((o) => o.label.toLowerCase());
        return (
          <section key={m.group_id} className="mb-8" aria-labelledby={`g-${m.group_id}`}>
            <SectionTitle>
              <span id={`g-${m.group_id}`}>{m.group_name}</span>
            </SectionTitle>
            <Card className="grid gap-6">
              <p className="text-sm text-muted">
                Du visas som <strong className="text-text">{m.display_name}</strong>. Tränaren ser{" "}
                {shared.length ? <strong className="text-text">{shared.join(", ")}</strong> : "bara att du är med"}.
              </p>

              {m.openFeedback ? (
                <div className="rounded-2xl border border-amber/35 bg-amber-soft p-4">
                  <p className="font-semibold text-amber">
                    Du har bett om återkoppling <Badge tone="amber">{relativeDay(m.openFeedback.created_at.slice(0, 10))}</Badge>
                  </p>
                  {m.openFeedback.message && <p className="mt-1 text-sm text-muted">”{m.openFeedback.message}”</p>}
                  <form action={withdrawFeedback} className="mt-2">
                    <input type="hidden" name="id" value={m.openFeedback.id} />
                    <button type="submit" className={buttonClass("ghost", "sm", "!px-0")}>
                      Ta tillbaka
                    </button>
                  </form>
                </div>
              ) : (
                <FeedbackForm groupId={m.group_id} />
              )}

              <details className="group border-t border-line pt-4">
                <summary className="cursor-pointer list-none font-semibold">
                  Ändra vad tränaren ser <span className="float-right text-faint group-open:rotate-180">⌄</span>
                </summary>
                <div className="mt-4">
                  <SharingForm
                    groupId={m.group_id}
                    name={m.display_name}
                    defaults={{ share_activity: m.share_activity, share_focus: m.share_focus, share_plays: m.share_plays }}
                  />
                </div>
              </details>

              <form action={leaveGroup} className="border-t border-line pt-4">
                <input type="hidden" name="group_id" value={m.group_id} />
                <ConfirmButton
                  message={`Lämna ${m.group_name}? Tränaren ser då ingenting av det du delat. Din egen data finns kvar.`}
                  className={buttonClass("ghost", "sm", "!px-0 text-danger")}
                >
                  Lämna gruppen
                </ConfirmButton>
              </form>
            </Card>
          </section>
        );
      })}

      <SectionTitle>{memberships.length ? "Gå med i ett till lag" : "Gå med i ditt lag"}</SectionTitle>
      <Card>
        <JoinGroupForm defaultCode={code} defaultName={profile.display_name} />
      </Card>
    </>
  );
}
