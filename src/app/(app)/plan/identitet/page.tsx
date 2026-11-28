import type { Metadata } from "next";
import Link from "next/link";
import { ReflectiveTextarea } from "@/components/reflective-textarea";
import { SubmitButton } from "@/components/submit-button";
import { ButtonLink, PageHeader, cx } from "@/components/ui";
import { saveIdentityAnswer } from "@/lib/actions/plan";
import { requireProfile } from "@/lib/auth";
import { IDENTITY_QUESTIONS, getIdentity, getTraits } from "@/lib/data/plan";
import { TraitList } from "../trait-list";

export const metadata: Metadata = { title: "Spelidentitet" };

const TOTAL = IDENTITY_QUESTIONS.length + 1;

export default async function IdentityPage({ searchParams }: PageProps<"/plan/identitet">) {
  await requireProfile();
  const { steg } = await searchParams;
  const step = Math.min(Math.max(Number(steg) || 1, 1), TOTAL);
  const [identity, traits] = await Promise.all([getIdentity(), getTraits()]);
  const q = IDENTITY_QUESTIONS[step - 1];
  const nextHref = step < TOTAL ? `/plan/identitet?steg=${step + 1}` : "/plan";

  return (
    <>
      <PageHeader back={{ href: "/plan", label: "Min plan" }} eyebrow={`Spelidentitet · ${step} av ${TOTAL}`} title="Vem vill du vara?" />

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
          <div className="flex items-center gap-3">
            <SubmitButton size="lg" className="flex-1">
              {step < IDENTITY_QUESTIONS.length ? "Spara och fortsätt" : "Spara"}
            </SubmitButton>
            <Link href={nextHref} className="px-3 text-sm font-semibold text-muted hover:text-text">
              Hoppa över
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
          <ButtonLink href="/plan" size="lg">
            Klar
          </ButtonLink>
        </div>
      )}
    </>
  );
}
