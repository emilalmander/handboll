import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getCategory } from "@/content/situationer";
import { ConfirmButton } from "@/components/confirm-button";
import { SituationActions } from "@/components/situation-actions";
import { Badge, Narrow, PageHeader, SectionTitle, TwoCol } from "@/components/ui";
import { deleteCustomSituation } from "@/lib/actions/activity";
import { requireProfile } from "@/lib/auth";
import { getCustomSituation } from "@/lib/data/activity";
import { areaForCategory } from "@/lib/labels";
import { CustomSituationForm } from "../custom-form";

export const metadata: Metadata = { title: "Egen situation" };

export default async function CustomSituationPage({ params, searchParams }: PageProps<"/situationer/egen/[id]">) {
  await requireProfile();
  const { id } = await params;
  const { redigera } = await searchParams;
  const s = await getCustomSituation(id);
  if (!s) notFound();

  if (redigera) {
    return (
      <Narrow>
        <PageHeader back={{ href: `/situationer/egen/${s.id}`, label: s.title }} crumb="Redigera" title="Redigera situation" />
        <CustomSituationForm defaults={s} />
        <form action={deleteCustomSituation} className="mt-6">
          <input type="hidden" name="id" value={s.id} />
          <ConfirmButton message="Radera situationen?" className="text-sm font-semibold text-danger hover:underline">
            Radera situationen
          </ConfirmButton>
        </form>
      </Narrow>
    );
  }

  return (
    <>
      <PageHeader
        back={{ href: "/situationer?flik=egna", label: "Mina situationer" }}
        crumb="Egen situation"
        title={s.title}
        action={
          <Link href={`/situationer/egen/${s.id}?redigera=1`} className="text-sm font-semibold text-muted hover:text-text">
            Redigera
          </Link>
        }
      />
      <TwoCol
        main={
          <>
      <div className="flex flex-wrap gap-1.5">
        <Badge tone="lime">Egen</Badge>
        <Badge>{getCategory(s.category)?.label ?? s.category}</Badge>
      </div>
      {s.description && <p className="mt-6 whitespace-pre-line text-[17px] leading-relaxed">{s.description}</p>}
      {s.questions.length > 0 && (
        <>
          <SectionTitle>Mina frågor</SectionTitle>
          <ol className="grid gap-2">
            {s.questions.map((q, i) => (
              <li key={`${i}-${q}`} className="glass flex gap-3 rounded-2xl border px-4 py-3">
                <span className="font-display text-xl font-bold text-lime">{i + 1}</span>
                <span className="pt-0.5">{q}</span>
              </li>
            ))}
          </ol>
        </>
      )}
          </>
        }
        side={
      <SituationActions
        title={s.title}
        customId={s.id}
        area={areaForCategory(s.category)}
        defaultFocus={s.my_focus}
        focusHref={`/plan/fokus/ny?egen=${s.id}`}
      />
        }
      />
    </>
  );
}
