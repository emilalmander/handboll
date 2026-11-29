import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/ui";
import { requireProfile } from "@/lib/auth";
import { getMatch } from "@/lib/data/activity";
import { getFocus } from "@/lib/data/plan";
import { formatDate } from "@/lib/dates";
import { ReflectionForm } from "./reflection-form";

export const metadata: Metadata = { title: "Matchreflektion" };

export default async function MatchReflectionPage({ params }: PageProps<"/match/[id]/reflektion">) {
  await requireProfile();
  const { id } = await params;
  const data = await getMatch(id);
  if (!data) notFound();
  const { match, reflection } = data;
  const focusId = reflection?.focus_area_id ?? match.focus_area_id;
  const focus = focusId ? await getFocus(focusId) : null;

  return (
    <>
      <PageHeader
        back={{ href: `/match/${match.id}`, label: match.opponent }}
        crumb="Matchreflektion"
        eyebrow={`Matchreflektion · ${formatDate(match.match_date)}`}
        title="Hur gick det?"
        subtitle="Frivilligt. Svara kort, utveckla eller hoppa över frågor."
      />
      <ReflectionForm
        matchId={match.id}
        focus={focus ? { id: focus.id, title: focus.title } : null}
        defaults={reflection}
      />
    </>
  );
}
