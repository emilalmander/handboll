import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCategory, getSituation, hasPositionsFor, isRelevantFor } from "@/content/situationer";
import { SituationActions } from "@/components/situation-actions";
import { SituationBadges, situationPositionText } from "@/components/situation-meta";
import { Card, PageHeader, SectionTitle, TwoCol } from "@/components/ui";
import { playerContext, requireProfile } from "@/lib/auth";
import { areaForCategory } from "@/lib/labels";

export async function generateMetadata({ params }: PageProps<"/situationer/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  return { title: getSituation(slug)?.title ?? "Situation" };
}

export default async function SituationPage({ params, searchParams }: PageProps<"/situationer/[slug]">) {
  const { profile } = await requireProfile();
  const { slug } = await params;
  const sp = await searchParams;
  const situation = getSituation(slug);
  if (!situation) notFound();
  const valj = sp.valj === "fokus";
  const niva = typeof sp.niva === "string" ? sp.niva : "";
  const player = playerContext(profile);
  // Bara den som har positioner på sidan kan vara "utanför" dem (inte t.ex. en tränare).
  const side = getCategory(situation.category)?.side ?? "general";
  const outside = hasPositionsFor(side, player) && !isRelevantFor(situation, player);

  return (
    <>
      <PageHeader
        back={{ href: valj ? `/situationer?valj=fokus${niva ? `&niva=${niva}` : ""}` : "/situationer", label: "Situationer" }}
        crumb={getCategory(situation.category)?.label}
        title={situation.title}
      />
      <TwoCol
        main={
          <>
      <SituationBadges situation={situation} />
      <p className="mt-3 text-sm text-muted">
        {situationPositionText(situation)}
        {outside && " · utanför dina positioner"}
      </p>

      <p className="mt-6 text-[17px] leading-relaxed">{situation.description}</p>

      <SectionTitle>Fundera på</SectionTitle>
      <ol className="grid gap-2">
        {situation.questions.map((q, i) => (
          <li key={q} className="glass flex gap-3 rounded-2xl border px-4 py-3">
            <span className="font-display text-xl font-bold text-lime">{i + 1}</span>
            <span className="pt-0.5">{q}</span>
          </li>
        ))}
      </ol>

      <SectionTitle>Möjliga handlingar</SectionTitle>
      <Card>
        <ul className="grid gap-2">
          {situation.examples.map((e) => (
            <li key={e} className="flex gap-2">
              <span aria-hidden className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-sky" />
              <span>{e}</span>
            </li>
          ))}
        </ul>
      </Card>
          </>
        }
        side={
      <SituationActions
        title={situation.title}
        slug={situation.slug}
        area={areaForCategory(situation.category)}
        focusHref={`/plan/fokus/ny?situation=${situation.slug}${niva ? `&niva=${niva}` : ""}`}
        chooseForFocus={valj}
      />
        }
      />
    </>
  );
}
