import type { Metadata } from "next";
import { MatchIcon, PlusIcon } from "@/components/icons";
import { ActivityTabs } from "@/components/plan-tabs";
import { Badge, ButtonLink, EmptyState, ListLink, PageHeader, SectionTitle } from "@/components/ui";
import { requireProfile } from "@/lib/auth";
import { getMatches } from "@/lib/data/activity";
import { relativeDay, todayISO } from "@/lib/dates";

export const metadata: Metadata = { title: "Match" };

const VENUE: Record<string, string> = { home: "Hemma", away: "Borta", neutral: "Neutral plan" };

export default async function MatchesPage() {
  await requireProfile();
  const matches = await getMatches();
  const today = todayISO();
  const upcoming = matches.filter((m) => m.match_date >= today).reverse();
  const played = matches.filter((m) => m.match_date < today);

  return (
    <>
      <ActivityTabs active="match" />
      <PageHeader
        eyebrow="Match"
        title="Matcher"
        subtitle="Förbered dig med din egen matchplan – och reflektera efteråt om du vill."
        action={
          <ButtonLink href="/match/ny" variant="match" size="sm" aria-label="Ny match">
            <PlusIcon className="h-4 w-4" /> Ny
          </ButtonLink>
        }
      />

      <SectionTitle>Kommande</SectionTitle>
      {upcoming.length === 0 ? (
        <EmptyState
          title="Ingen kommande match"
          text="Lägg in nästa match och gör din egen matchplan utifrån lagets genomgång."
          action={
            <ButtonLink href="/match/ny" variant="match">
              Lägg in match
            </ButtonLink>
          }
        />
      ) : (
        <div className="grid gap-2 sm:grid-cols-2">
          {upcoming.map((m) => (
            <ListLink
              key={m.id}
              href={`/match/${m.id}`}
              leading={<MatchIcon className="h-5 w-5 text-ember" />}
              title={m.opponent}
              meta={[relativeDay(m.match_date, today), m.venue ? VENUE[m.venue] : null].filter(Boolean).join(" · ")}
              trailing={<Badge tone={m.note_count > 0 ? "ember" : "neutral"}>{m.note_count > 0 ? `${m.note_count} anteckningar` : "Ingen plan än"}</Badge>}
            />
          ))}
        </div>
      )}

      {played.length > 0 && (
        <>
          <SectionTitle>Spelade</SectionTitle>
          <div className="grid gap-2 sm:grid-cols-2">
            {played.map((m) => (
              <ListLink
                key={m.id}
                href={`/match/${m.id}`}
                title={m.opponent}
                meta={relativeDay(m.match_date, today)}
                trailing={m.has_reflection ? <Badge tone="lime">Reflekterad</Badge> : undefined}
              />
            ))}
          </div>
        </>
      )}
    </>
  );
}
