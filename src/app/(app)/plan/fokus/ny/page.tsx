import type { Metadata } from "next";
import Link from "next/link";
import type { ComponentType, SVGProps } from "react";
import { getCategory, getSituation, pickInspiration, situationsFor } from "@/content/situationer";
import { ArrowRightIcon, BankIcon, PlanIcon, SparkIcon } from "@/components/icons";
import { ButtonLink, Card, PageHeader, SectionTitle } from "@/components/ui";
import { playerContext, requireProfile } from "@/lib/auth";
import { getCustomSituation } from "@/lib/data/activity";
import { getActiveFocus, getTraits } from "@/lib/data/plan";
import { addDays, todayISO } from "@/lib/dates";
import { areaForCategory, type Area } from "@/lib/labels";
import { FocusWizard } from "../focus-form";

export const metadata: Metadata = { title: "Nytt fokus" };

/**
 * Nytt fokus i tre lägen, så att det alltid finns ett tydligt nästa tryck:
 * 1. Start – välj hur du vill hitta ditt fokus.
 * 2. Upptäck – frågor utifrån din plan och förslag på situationer.
 * 3. Guiden – en fråga i taget (när man vet vad, eller utgår från en situation).
 */
export default async function NewFocusPage({ searchParams }: PageProps<"/plan/fokus/ny">) {
  const { profile } = await requireProfile();
  const sp = await searchParams;
  const str = (v: string | string[] | undefined) => (typeof v === "string" ? v : undefined);
  const [{ main, complements }, traits] = await Promise.all([getActiveFocus(), getTraits()]);

  const situation = getSituation(str(sp.situation));
  const custom = str(sp.egen) ? await getCustomSituation(str(sp.egen)!) : null;
  const discover = str(sp.upptack) === "1";
  const write = str(sp.skriv) === "1";
  const complementsFull = complements.length >= 3;
  const level: "main" | "complement" =
    !main ? "main" : str(sp.niva) === "main" || complementsFull ? "main" : "complement";

  const nivaParam = `niva=${level}`;
  const today = todayISO();

  const source = situation
    ? { title: situation.title, questions: situation.questions, category: getCategory(situation.category)?.label }
    : custom
      ? { title: custom.title, questions: custom.questions, category: "Egen situation" }
      : null;

  const levelLabel = level === "main" ? "Huvudfokus" : "Kompletterande fokus";
  const header = (
    title: string,
    { back = { href: "/plan", label: "Plan" }, crumb = "Nytt fokus", eyebrow = levelLabel as string | null } = {},
  ) => <PageHeader back={back} crumb={crumb} eyebrow={eyebrow ?? undefined} title={title} />;

  // ------------------------------------------------ 3. Guiden
  if (source || write) {
    return (
      <>
        {header(main ? "Nytt fokus" : "Ditt huvudfokus", { eyebrow: null })}
        <FocusWizard
          defaults={{
            level,
            title: source?.title,
            area: situation
              ? areaForCategory(situation.category)
              : custom
                ? (areaForCategory(custom.category) as Area)
                : undefined,
            situation_slug: situation?.slug ?? null,
            custom_situation_id: custom?.id ?? null,
          }}
          hasMain={Boolean(main)}
          mainTitle={main?.title}
          complementsFull={complementsFull}
          today={today}
          minReviewDate={addDays(today, 7)}
          traits={traits.map((t) => ({ kind: t.kind, text: t.text }))}
          source={source}
        />
      </>
    );
  }

  // ------------------------------------------------ 2. Upptäck
  if (discover) {
    const inspiration = pickInspiration(situationsFor(playerContext(profile)), `${profile.id}-${today}`, 3);
    const strengths = traits.filter((t) => t.kind === "strength");
    const opportunities = traits.filter((t) => t.kind === "opportunity");
    const limitations = traits.filter((t) => t.kind === "limitation");

    return (
      <>
        {header("Hjälp mig upptäcka", { back: { href: `/plan/fokus/ny?${nivaParam}`, label: "Nytt fokus" }, crumb: "Upptäck" })}
        <p className="-mt-2 mb-6 text-muted">Läs frågorna och tänk efter. Välj sedan en situation eller skriv ditt fokus.</p>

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
        </div>

        <SectionTitle>Situationer för dina positioner</SectionTitle>
        <div className="grid gap-2">
          {inspiration.map((s) => (
            <Link
              key={s.slug}
              href={`/plan/fokus/ny?situation=${s.slug}&${nivaParam}`}
              className="flex items-center gap-3 rounded-2xl border border-line bg-surface p-4 transition hover:border-line-strong"
            >
              <span className="min-w-0 flex-1">
                <span className="block text-xs text-faint">{getCategory(s.category)?.label}</span>
                <span className="block font-semibold">{s.title}</span>
                <span className="mt-1 block text-sm text-muted">{s.questions[0]}</span>
              </span>
              <ArrowRightIcon className="h-4 w-4 shrink-0 text-faint" />
            </Link>
          ))}
        </div>

        <div className="mt-8 grid gap-2">
          <ButtonLink href={`/plan/fokus/ny?skriv=1&${nivaParam}`} size="lg">
            Jag vet vad jag vill utveckla
          </ButtonLink>
          <ButtonLink href={`/situationer?valj=fokus&${nivaParam}`} variant="secondary" size="lg">
            Se fler situationer
          </ButtonLink>
        </div>
      </>
    );
  }

  // ------------------------------------------------ 1. Start
  const paths: { href: string; title: string; text: string; Icon: ComponentType<SVGProps<SVGSVGElement>>; tone: string }[] = [
    {
      href: `/plan/fokus/ny?skriv=1&${nivaParam}`,
      title: "Jag vet vad jag vill utveckla",
      text: "Vi tar det en fråga i taget.",
      Icon: PlanIcon,
      tone: "text-lime",
    },
    {
      href: `/situationer?valj=fokus&${nivaParam}`,
      title: "Välj en situation",
      text: "Utgå från en situation i situationsbanken.",
      Icon: BankIcon,
      tone: "text-amber",
    },
    {
      href: `/plan/fokus/ny?upptack=1&${nivaParam}`,
      title: "Hjälp mig upptäcka",
      text: "Några frågor som utgår från dina styrkor.",
      Icon: SparkIcon,
      tone: "text-sky",
    },
  ];

  return (
    <>
      {header("Vad vill du utveckla?")}
      <p className="-mt-2 mb-6 text-muted">
        {level === "main"
          ? "Ditt huvudfokus är det du främst vill utveckla just nu. Hur vill du börja?"
          : "Ett kompletterande fokus utvecklar du vid sidan av huvudfokuset. Hur vill du börja?"}
      </p>
      <div className="grid gap-2">
        {paths.map(({ href, title, text, Icon, tone }) => (
          <Link
            key={href}
            href={href}
            className="glass flex items-center gap-3 rounded-2xl border p-4 transition hover:!border-line-strong"
          >
            <Icon className={`h-6 w-6 shrink-0 ${tone}`} />
            <span className="min-w-0 flex-1">
              <span className="block font-semibold">{title}</span>
              <span className="block text-sm text-muted">{text}</span>
            </span>
            <ArrowRightIcon className="h-5 w-5 shrink-0 text-faint" />
          </Link>
        ))}
      </div>
    </>
  );
}
