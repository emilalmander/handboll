import type { Metadata } from "next";
import Link from "next/link";
import { FocusRow, MainFocusCard } from "@/components/focus";
import { PlusIcon } from "@/components/icons";
import { PlanTabs } from "@/components/plan-tabs";
import { ButtonLink, Card, EmptyState, FormMessage, PageHeader, SectionTitle, TwoCol } from "@/components/ui";
import { requireProfile } from "@/lib/auth";
import { getWeekPlan } from "@/lib/data/activity";
import { IDENTITY_QUESTIONS, getActiveFocus, getIdentity, getRemovedTraits, getTraits, identityProgress } from "@/lib/data/plan";
import { isoWeekNumber, weekStartISO } from "@/lib/dates";
import { APPROACH_ORDER } from "@/lib/labels";
import { TraitList } from "./trait-list";

export const metadata: Metadata = { title: "Plan" };

export default async function PlanPage({ searchParams }: PageProps<"/plan">) {
  await requireProfile();
  const { avslutat, identitet } = await searchParams;
  const [identity, traits, removed, { main, complements }, week] = await Promise.all([
    getIdentity(),
    getTraits(),
    getRemovedTraits(),
    getActiveFocus(),
    getWeekPlan(),
  ]);
  const progress = identityProgress(identity);
  const answered = IDENTITY_QUESTIONS.filter((q) => identity?.[q.key]);

  return (
    <>
      <PlanTabs active="plan" />
      <PageHeader
        eyebrow="Utvecklingsplan"
        title="Plan"
        subtitle="Utveckla det du är bra på. Upptäck vad du kan bli ännu bättre på. Bygg bort det som begränsar dig."
      />

      {avslutat && <FormMessage success="Fokuset är avslutat och sparat i din historik." />}
      {identitet === "sparad" && (
        <div className="mb-5">
          <FormMessage success="Din spelidentitet är sparad." />
        </div>
      )}

      <TwoCol
        main={
          <>
            {/* ------------------------------------------------ Spelidentitet */}
            <SectionTitle
              action={
                progress > 0 && (
                  <Link href="/plan/identitet?alla=1" className="text-sm font-semibold text-muted hover:text-text">
                    Redigera allt
                  </Link>
                )
              }
            >
              Spelidentitet
            </SectionTitle>
            {progress === 0 ? (
              <Card>
                <p className="font-semibold">Vilken spelare vill du vara?</p>
                <p className="mt-1 text-sm text-muted">
                  Fyra korta frågor. Svara i din egen takt – du kan fortsätta senare.
                </p>
                <ButtonLink href="/plan/identitet" className="mt-4">
                  Börja
                </ButtonLink>
              </Card>
            ) : (
              <Card className="grid gap-4">
                {answered.map((q) => (
                  <div key={q.key} className="group">
                    <div className="flex items-start justify-between gap-3">
                      <p className="text-xs font-semibold uppercase tracking-wider text-faint">{q.question}</p>
                      <Link
                        href={`/plan/identitet?fraga=${q.key}`}
                        aria-label={`Ändra svaret på: ${q.question}`}
                        className="-my-1 shrink-0 rounded-lg px-2 py-1 text-xs font-semibold text-muted hover:bg-white/5 hover:text-text"
                      >
                        Ändra
                      </Link>
                    </div>
                    <p className="mt-1 whitespace-pre-line text-[15px]">{identity?.[q.key]}</p>
                  </div>
                ))}
                {progress < IDENTITY_QUESTIONS.length && (
                  <Link
                    href={`/plan/identitet?steg=${IDENTITY_QUESTIONS.findIndex((q) => !identity?.[q.key]) + 1}`}
                    className="text-sm font-semibold text-lime"
                  >
                    Fortsätt – {progress} av {IDENTITY_QUESTIONS.length} besvarade →
                  </Link>
                )}
              </Card>
            )}

            {/* ------------------------------------------------ Styrkor m.m. */}
            <SectionTitle>Styrkor, möjligheter och begränsningar</SectionTitle>
            <div className="grid gap-3">
              {APPROACH_ORDER.map((kind) => (
                <TraitList
                  key={kind}
                  kind={kind}
                  traits={traits.filter((t) => t.kind === kind)}
                  removed={removed.filter((t) => t.kind === kind)}
                />
              ))}
            </div>
          </>
        }
        side={
          <>
            {/* ------------------------------------------------ Fokusområden */}
            <SectionTitle>Långsiktigt fokus</SectionTitle>
            <p className="-mt-1 mb-4 text-sm text-muted">
              Ett huvudfokus och ett till tre kompletterande. De kompletterande gör att du alltid har något att utveckla
              – även när laget tränar på något annat.
            </p>
            <div className="grid gap-3">
              {main ? (
                <MainFocusCard focus={main} href={`/plan/fokus/${main.id}`} />
              ) : (
                <EmptyState
                  title="Inget huvudfokus än"
                  text="Vad vill du främst utveckla den närmaste tiden?"
                  action={<ButtonLink href="/plan/fokus/ny?niva=main">Välj huvudfokus</ButtonLink>}
                />
              )}
              {complements.map((f, i) => (
                <FocusRow key={f.id} focus={f} href={`/plan/fokus/${f.id}`} label={`Kompletterande ${i + 1}`} />
              ))}
              {main && complements.length < 3 && (
                <Link
                  href="/plan/fokus/ny?niva=complement"
                  className="glass flex items-center justify-center gap-2 rounded-2xl border border-dashed !border-line-strong py-3.5 text-sm font-semibold text-muted hover:!border-lime hover:text-lime"
                >
                  <PlusIcon className="h-4 w-4" /> Lägg till kompletterande fokus
                </Link>
              )}
            </div>

            {/* ------------------------------------------------ Veckan */}
            <SectionTitle>Vecka {isoWeekNumber(weekStartISO())}</SectionTitle>
            <Card>
              {week && week.items.length > 0 ? (
                <>
                  <ul className="grid gap-2">
                    {week.items.map((item) => (
                      <li key={item.id} className="flex gap-2">
                        <span aria-hidden className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-lime" />
                        <span>
                          <span className="font-semibold">{item.title}</span>
                          {item.how && <span className="block text-sm text-muted">{item.how}</span>}
                        </span>
                      </li>
                    ))}
                  </ul>
                  <ButtonLink href="/vecka" variant="secondary" size="sm" className="mt-4">
                    Ändra veckans fokus
                  </ButtonLink>
                </>
              ) : (
                <>
                  <p className="font-semibold">Ingen veckoplan än</p>
                  <p className="mt-1 text-sm text-muted">Ta två minuter och välj en riktning för veckan.</p>
                  <ButtonLink href="/vecka" size="sm" className="mt-4">
                    Planera veckan
                  </ButtonLink>
                </>
              )}
            </Card>
          </>
        }
      />
    </>
  );
}
