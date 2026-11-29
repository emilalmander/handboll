import type { Metadata } from "next";
import Link from "next/link";
import { getCategory, getSituation, pickInspiration, situationsFor } from "@/content/situationer";
import { BankIcon, SparkIcon } from "@/components/icons";
import { Card, PageHeader, SectionTitle } from "@/components/ui";
import { playerContext, requireProfile } from "@/lib/auth";
import { getCustomSituation } from "@/lib/data/activity";
import { getActiveFocus, getTraits } from "@/lib/data/plan";
import { addDays, todayISO } from "@/lib/dates";
import { areaForCategory, type Area } from "@/lib/labels";
import { FocusForm } from "../focus-form";

export const metadata: Metadata = { title: "Nytt fokus" };

export default async function NewFocusPage({ searchParams }: PageProps<"/plan/fokus/ny">) {
  const { profile } = await requireProfile();
  const sp = await searchParams;
  const str = (v: string | string[] | undefined) => (typeof v === "string" ? v : undefined);
  const [{ main, complements }, traits] = await Promise.all([getActiveFocus(), getTraits()]);

  const situation = getSituation(str(sp.situation));
  const custom = str(sp.egen) ? await getCustomSituation(str(sp.egen)!) : null;
  const discover = str(sp.upptack) === "1";
  const complementsFull = complements.length >= 3;
  const level: "main" | "complement" =
    !main ? "main" : str(sp.niva) === "main" || complementsFull ? "main" : "complement";

  const nivaParam = `niva=${level}`;
  const inspiration = pickInspiration(situationsFor(playerContext(profile)), `${profile.id}-${todayISO()}`, 3);
  const strengths = traits.filter((t) => t.kind === "strength");
  const opportunities = traits.filter((t) => t.kind === "opportunity");
  const limitations = traits.filter((t) => t.kind === "limitation");

  const source = situation
    ? { title: situation.title, questions: situation.questions, category: getCategory(situation.category)?.label }
    : custom
      ? { title: custom.title, questions: custom.questions, category: "Egen situation" }
      : null;

  return (
    <>
      <PageHeader
        back={{ href: "/plan", label: "Min plan" }}
        crumb="Nytt fokus"
        eyebrow={level === "main" ? "Huvudfokus" : "Kompletterande fokus"}
        title="Vad vill du utveckla?"
        subtitle="Du bestämmer. Appen hjälper dig att göra det konkret."
      />

      {!source && (
        <div className="mb-8 grid gap-2">
          <a href="#formular" className="rounded-2xl border border-line bg-surface p-4 transition hover:border-line-strong">
            <p className="font-semibold">Jag vet vad jag vill utveckla</p>
            <p className="text-sm text-muted">Formulera ditt fokus med egna ord.</p>
          </a>
          <Link
            href={`/situationer?valj=fokus&${nivaParam}`}
            className="flex items-start gap-3 rounded-2xl border border-line bg-surface p-4 transition hover:border-line-strong"
          >
            <BankIcon className="mt-0.5 h-5 w-5 text-lime" />
            <span>
              <span className="block font-semibold">Välj en situation</span>
              <span className="block text-sm text-muted">Bläddra i situationsbanken för dina positioner.</span>
            </span>
          </Link>
          <Link
            href={`/plan/fokus/ny?upptack=1&${nivaParam}`}
            className="flex items-start gap-3 rounded-2xl border border-line bg-surface p-4 transition hover:border-line-strong"
          >
            <SparkIcon className="mt-0.5 h-5 w-5 text-sky" />
            <span>
              <span className="block font-semibold">Hjälp mig upptäcka</span>
              <span className="block text-sm text-muted">Några frågor som utgår från dina styrkor.</span>
            </span>
          </Link>
        </div>
      )}

      {discover && !source && (
        <section className="mb-8">
          <SectionTitle>Upptäck</SectionTitle>
          <div className="grid gap-3">
            {strengths.length > 0 ? (
              strengths.slice(0, 2).map((s) => (
                <Card key={s.id} className="border-lime/30">
                  <p className="text-xs font-semibold uppercase tracking-wider text-lime">Din styrka</p>
                  <p className="mt-1 font-semibold">{s.text}</p>
                  <ul className="mt-2 space-y-1 text-sm text-muted">
                    <li>Hur kan den bli ännu bättre?</li>
                    <li>I vilka nya situationer skulle du kunna använda den?</li>
                    <li>Hur kan den skapa möjligheter för dina medspelare?</li>
                  </ul>
                </Card>
              ))
            ) : (
              <Card>
                <p className="font-semibold">Börja med dina styrkor</p>
                <p className="mt-1 text-sm text-muted">
                  Vad är du bra på? Lägg till några styrkor i{" "}
                  <Link href="/plan" className="underline underline-offset-4">
                    din plan
                  </Link>{" "}
                  – då kan appen ställa bättre frågor.
                </p>
              </Card>
            )}
            {opportunities[0] && (
              <Card className="border-sky/30">
                <p className="text-xs font-semibold uppercase tracking-wider text-sky">En möjlighet</p>
                <p className="mt-1 font-semibold">{opportunities[0].text}</p>
                <ul className="mt-2 space-y-1 text-sm text-muted">
                  <li>Vad skulle hända i ditt spel om du utvecklade det här?</li>
                  <li>Vad behöver du testa för att ta reda på det?</li>
                </ul>
              </Card>
            )}
            {limitations[0] && (
              <Card className="border-amber/30">
                <p className="text-xs font-semibold uppercase tracking-wider text-amber">Något som begränsar</p>
                <p className="mt-1 font-semibold">{limitations[0].text}</p>
                <ul className="mt-2 space-y-1 text-sm text-muted">
                  <li>Hur mycket hindrar det dig från att använda dina styrkor?</li>
                  <li>I vilka situationer märks det mest?</li>
                </ul>
              </Card>
            )}
            <p className="mt-2 text-sm font-semibold text-muted">Inspiration för dina positioner</p>
            {inspiration.map((s) => (
              <Link
                key={s.slug}
                href={`/plan/fokus/ny?situation=${s.slug}&${nivaParam}`}
                className="rounded-2xl border border-line bg-surface p-4 transition hover:border-line-strong"
              >
                <p className="text-xs text-faint">{getCategory(s.category)?.label}</p>
                <p className="font-semibold">{s.title}</p>
                <p className="mt-1 text-sm text-muted">{s.questions[0]}</p>
              </Link>
            ))}
          </div>
        </section>
      )}

      {source && (
        <Card className="mb-8 border-lime/30">
          <p className="text-xs font-semibold uppercase tracking-wider text-lime">Utgår från: {source.category}</p>
          <p className="mt-1 font-display text-xl font-bold uppercase">{source.title}</p>
          {source.questions.length > 0 && (
            <ul className="mt-3 space-y-1.5 text-sm text-muted">
              {source.questions.map((q) => (
                <li key={q} className="flex gap-2">
                  <span aria-hidden className="text-lime">
                    ?
                  </span>
                  {q}
                </li>
              ))}
            </ul>
          )}
        </Card>
      )}

      <div id="formular" className="scroll-mt-20">
        <FocusForm
          defaults={{
            level,
            title: source?.title,
            area: situation ? areaForCategory(situation.category) : custom ? (areaForCategory(custom.category) as Area) : undefined,
            situation_slug: situation?.slug ?? null,
            custom_situation_id: custom?.id ?? null,
          }}
          hasMain={Boolean(main)}
          complementsFull={complementsFull}
          minReviewDate={addDays(todayISO(), 7)}
        />
      </div>
    </>
  );
}
