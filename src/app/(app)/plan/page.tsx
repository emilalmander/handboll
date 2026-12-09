import type { Metadata } from "next";
import Link from "next/link";
import { FocusRow, MainFocusCard } from "@/components/focus";
import { PlusIcon } from "@/components/icons";
import { PlanTabs } from "@/components/plan-tabs";
import { ButtonLink, Card, FormMessage, SectionTitle, TwoCol } from "@/components/ui";
import { requireProfile } from "@/lib/auth";
import { IDENTITY_QUESTIONS, getActiveFocus, getIdentity, getRemovedTraits, getTraits, identityProgress } from "@/lib/data/plan";
import { APPROACH_ORDER } from "@/lib/labels";
import { TraitList } from "./trait-list";

export const metadata: Metadata = { title: "Plan" };

export default async function PlanPage({ searchParams }: PageProps<"/plan">) {
  await requireProfile();
  const { avslutat, identitet } = await searchParams;
  const [identity, traits, removed, { main, complements }] = await Promise.all([
    getIdentity(),
    getTraits(),
    getRemovedTraits(),
    getActiveFocus(),
  ]);
  const progress = identityProgress(identity);
  const answered = IDENTITY_QUESTIONS.filter((q) => identity?.[q.key]);

  return (
    <>
      <PlanTabs active="plan" />
      <h1 className="sr-only">Plan</h1>

      {avslutat && <FormMessage success="Fokuset är avslutat och sparat i din historik." />}
      {identitet === "sparad" && (
        <div className="mb-5">
          <FormMessage success="Din spelidentitet är sparad." />
        </div>
      )}

      {!main && (
        <Card className="mb-6 !border-lime/40">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-lime">Nästa steg</p>
          <p className="mt-1 font-display text-2xl font-bold uppercase leading-tight">Välj ditt huvudfokus</p>
          <p className="mt-1 text-sm text-muted">Det du främst vill utveckla just nu. Vi tar det en fråga i taget.</p>
          <ButtonLink href="/plan/fokus/ny?niva=main" className="mt-4">
            Välj huvudfokus
          </ButtonLink>
        </Card>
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
                <ButtonLink href="/plan/identitet" className="mt-4">
                  Börja
                </ButtonLink>
              </Card>
            ) : (
              <Card className="grid gap-4">
                {answered.map((q) => (
                  <div key={q.key} className="group">
                    <div className="flex items-start justify-between gap-3">
                      <p className="text-xs font-semibold uppercase tracking-wider text-faint">{q.short}</p>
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
          (main || complements.length > 0) && (
            <>
              {/* ------------------------------------------------ Fokusområden */}
              <SectionTitle>Fokus</SectionTitle>
              <div className="grid gap-3">
                {main && <MainFocusCard focus={main} href={`/plan/fokus/${main.id}`} />}
                {complements.map((f, i) => (
                  <FocusRow key={f.id} focus={f} href={`/plan/fokus/${f.id}`} label={`Kompletterande ${i + 1}`} />
                ))}
                {main && complements.length < 3 && (
                  <Link
                    href="/plan/fokus/ny?niva=complement"
                    className="glass flex items-center justify-center gap-2 rounded-2xl border border-dashed !border-line-strong py-3.5 text-sm font-semibold text-muted hover:!border-lime hover:text-lime"
                  >
                    <PlusIcon className="h-4 w-4" /> Kompletterande fokus
                  </Link>
                )}
              </div>
            </>
          )
        }
      />
    </>
  );
}
