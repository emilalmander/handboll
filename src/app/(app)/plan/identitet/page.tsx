import type { Metadata } from "next";
import Link from "next/link";
import { ReflectiveTextarea } from "@/components/reflective-textarea";
import { SubmitButton } from "@/components/submit-button";
import { ButtonLink, PageHeader, cx } from "@/components/ui";
import { saveIdentityAll, saveIdentityAnswer } from "@/lib/actions/plan";
import { requireProfile } from "@/lib/auth";
import { IDENTITY_QUESTIONS, getActiveFocus, getIdentity, getTraits } from "@/lib/data/plan";
import { TraitList } from "../trait-list";

export const metadata: Metadata = { title: "Spelidentitet" };

const TOTAL = IDENTITY_QUESTIONS.length + 1;

export default async function IdentityPage({ searchParams }: PageProps<"/plan/identitet">) {
  await requireProfile();
  const { steg, fraga, alla } = await searchParams;
  const step = Math.min(Math.max(Number(steg) || 1, 1), TOTAL);
  const [identity, traits, { main }] = await Promise.all([getIdentity(), getTraits(), getActiveFocus()]);

  // ------------------------------------------------ Redigera allt på en gång
  if (alla) {
    return (
      <>
        <PageHeader back={{ href: "/plan", label: "Plan" }} crumb="Spelidentitet" title="Vem vill du vara?" />
        <form action={saveIdentityAll} className="grid gap-8">
          {IDENTITY_QUESTIONS.map((q) => (
            <ReflectiveTextarea
              key={q.key}
              name={q.key}
              label={q.question}
              prompt="identity"
              rows={3}
              defaultValue={identity?.[q.key]}
              placeholder={q.placeholder}
            />
          ))}
          <div className="grid grid-cols-2 gap-2">
            <ButtonLink href="/plan" variant="secondary" size="lg">
              Avbryt
            </ButtonLink>
            <SubmitButton size="lg">Spara</SubmitButton>
          </div>
        </form>
      </>
    );
  }

  // ------------------------------------------------ Ändra en enda fråga
  const single = IDENTITY_QUESTIONS.find((x) => x.key === fraga);
  if (single) {
    return (
      <>
        <PageHeader back={{ href: "/plan", label: "Plan" }} crumb="Spelidentitet" title="Ändra svar" />
        <form action={saveIdentityAnswer} className="grid gap-6">
          <input type="hidden" name="key" value={single.key} />
          <input type="hidden" name="next" value="/plan?identitet=sparad" />
          <div>
            <h2 className="font-display text-3xl font-bold uppercase leading-tight">{single.question}</h2>
            <p className="mt-2 text-muted">{single.hint}</p>
          </div>
          <ReflectiveTextarea
            name="answer"
            prompt="identity"
            rows={5}
            defaultValue={identity?.[single.key]}
            placeholder={single.placeholder}
          />
          <div className="grid grid-cols-2 gap-2">
            <ButtonLink href="/plan" variant="secondary" size="lg">
              Avbryt
            </ButtonLink>
            <SubmitButton size="lg">Spara</SubmitButton>
          </div>
        </form>
      </>
    );
  }

  // ------------------------------------------------ Första gången: en fråga i taget
  const q = IDENTITY_QUESTIONS[step - 1];
  const nextHref = step < TOTAL ? `/plan/identitet?steg=${step + 1}` : "/plan";
  const prevHref = step > 1 ? `/plan/identitet?steg=${step - 1}` : null;

  return (
    <>
      <PageHeader back={{ href: "/plan", label: "Plan" }} crumb={`Spelidentitet · steg ${step} av ${TOTAL}`} title="Vem vill du vara?" />

      <ol className="mb-8 flex gap-1.5" aria-hidden>
        {Array.from({ length: TOTAL }, (_, i) => (
          <li key={i} className={cx("h-1.5 flex-1 rounded-full", i < step ? "bg-lime" : "bg-surface-3")} />
        ))}
      </ol>

      {q ? (
        <form action={saveIdentityAnswer} className="grid gap-6">
          <input type="hidden" name="key" value={q.key} />
          <input type="hidden" name="next" value={nextHref} />
          <div>
            <h2 className="font-display text-3xl font-bold uppercase leading-tight">{q.question}</h2>
            <p className="mt-2 text-muted">{q.hint}</p>
          </div>
          <ReflectiveTextarea
            key={q.key}
            name="answer"
            prompt="identity"
            rows={5}
            defaultValue={identity?.[q.key]}
            placeholder={q.placeholder}
          />
          <p className="text-sm text-muted">Det finns inga rätta svar. Du kan alltid ändra dig senare.</p>
          <div className="grid grid-cols-2 gap-2">
            {prevHref && (
              <ButtonLink href={prevHref} variant="secondary" size="lg">
                ← Föregående
              </ButtonLink>
            )}
            <SubmitButton size="lg" className={prevHref ? "" : "col-span-2"}>
              Spara och fortsätt
            </SubmitButton>
          </div>
          <div className="flex items-center justify-between gap-3 text-sm font-semibold">
            <Link href={nextHref} className="text-muted hover:text-text">
              Hoppa över frågan →
            </Link>
            <Link href="/plan" className="text-muted hover:text-text">
              Fortsätt senare
            </Link>
          </div>
        </form>
      ) : (
        <div className="grid gap-6">
          <div>
            <h2 className="font-display text-3xl font-bold uppercase leading-tight">Vilka är dina största styrkor?</h2>
            <p className="mt-2 text-muted">
              Din utveckling börjar i det du redan är bra på. Skriv några korta punkter.
            </p>
          </div>
          <TraitList kind="strength" traits={traits.filter((t) => t.kind === "strength")} />
          {main ? (
            <div className="grid grid-cols-2 gap-2">
              <ButtonLink href={prevHref ?? "/plan"} variant="secondary" size="lg">
                ← Föregående
              </ButtonLink>
              <ButtonLink href="/plan" size="lg">
                Klar
              </ButtonLink>
            </div>
          ) : (
            <>
              <p className="text-sm text-muted">
                Nästa steg: välj ditt <span className="font-semibold text-text">huvudfokus</span> – det du främst vill
                utveckla just nu.
              </p>
              <div className="grid grid-cols-2 gap-2">
                <ButtonLink href={prevHref ?? "/plan"} variant="secondary" size="lg">
                  ← Föregående
                </ButtonLink>
                <ButtonLink href="/plan/fokus/ny?niva=main" size="lg">
                  Fortsätt
                </ButtonLink>
              </div>
              <div className="text-right text-sm font-semibold">
                <Link href="/plan" className="text-muted hover:text-text">
                  Fortsätt senare
                </Link>
              </div>
            </>
          )}
        </div>
      )}
    </>
  );
}
