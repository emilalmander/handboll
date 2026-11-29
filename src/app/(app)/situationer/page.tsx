import type { Metadata } from "next";
import Link from "next/link";
import type { CSSProperties } from "react";
import {
  categoryColor,
  CATEGORIES,
  SITUATIONS,
  categoriesForSide,
  getCategory,
  isRelevantFor,
  pickInspiration,
  searchSituations,
  situationsFor,
  type Side,
} from "@/content/situationer";
import { PlusIcon, SparkIcon } from "@/components/icons";
import { situationPositionText } from "@/components/situation-meta";
import { ButtonLink, EmptyState, ListLink, PageHeader, cx } from "@/components/ui";
import { playerContext, requireProfile } from "@/lib/auth";
import { getCustomSituations } from "@/lib/data/activity";
import { todayISO } from "@/lib/dates";

export const metadata: Metadata = { title: "Situationer" };

const TABS: { key: string; side?: Side; label: string }[] = [
  { key: "anfall", side: "attack", label: "Anfall" },
  { key: "forsvar", side: "defense", label: "Försvar" },
  { key: "ovrigt", side: "general", label: "Mentalt & fysiskt" },
  { key: "egna", label: "Mina egna" },
];

export default async function SituationsPage({ searchParams }: PageProps<"/situationer">) {
  const { profile } = await requireProfile();
  const sp = await searchParams;
  const str = (v: string | string[] | undefined) => (typeof v === "string" ? v : "");
  const tab = TABS.find((t) => t.key === str(sp.flik)) ?? TABS[0];
  const showAll = str(sp.alla) === "1";
  const q = str(sp.q).slice(0, 80);
  const valj = str(sp.valj);
  const niva = str(sp.niva);
  const player = playerContext(profile);

  // Behåll valläge (t.ex. "välj situation för nytt fokus") i alla länkar.
  const keep = new URLSearchParams();
  if (valj) keep.set("valj", valj);
  if (niva) keep.set("niva", niva);
  const withKeep = (params: Record<string, string>) => {
    const p = new URLSearchParams(keep);
    Object.entries(params).forEach(([k, v]) => v && p.set(k, v));
    return `/situationer?${p.toString()}`;
  };
  const detailHref = (slug: string) => `/situationer/${slug}${keep.size ? `?${keep.toString()}` : ""}`;

  const customs = tab.key === "egna" || q ? await getCustomSituations() : [];
  const inspiration = pickInspiration(situationsFor(player), `${profile.id}-${todayISO()}`, 3);

  let results = SITUATIONS.filter((s) => (showAll ? true : isRelevantFor(s, player)));
  if (q) results = searchSituations(results, q);
  const sideResults = tab.side ? results.filter((s) => getCategory(s.category)?.side === tab.side) : [];
  const groups = tab.side
    ? categoriesForSide(tab.side)
        .map((c) => ({ category: c, items: sideResults.filter((s) => s.category === c.key) }))
        .filter((g) => g.items.length > 0)
    : [];

  return (
    <>
      <PageHeader
        eyebrow="Situationsbank"
        title="Situationer"
        subtitle="Hitta något att utveckla. Exemplen är inspiration – inte facit."
      />

      {valj === "fokus" && (
        <p className="mb-5 rounded-2xl border border-lime/30 bg-lime-soft px-4 py-3 text-sm">
          Välj en situation att utgå från för ditt nya fokus.{" "}
          <Link href={`/plan/fokus/ny${niva ? `?niva=${niva}` : ""}`} className="font-semibold underline underline-offset-4">
            Avbryt
          </Link>
        </p>
      )}

      {!q && !valj && (
        <section aria-label="Inspiration" className="mb-6">
          <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-sky">
            <SparkIcon className="h-4 w-4" /> Inspiration för dig idag
          </p>
          <div className="-mx-4 flex snap-x scroll-px-4 gap-3 overflow-x-auto px-4 pb-2 sm:-mx-6 sm:scroll-px-6 sm:px-6 md:mx-0 md:grid md:grid-cols-3 md:overflow-visible md:px-0">
            {inspiration.map((s) => (
              <Link
                key={s.slug}
                href={detailHref(s.slug)}
                style={{ "--tint": categoryColor(s.category) } as CSSProperties}
                className="glass tinted w-64 shrink-0 snap-start rounded-[var(--radius-card)] border p-4 transition hover:-translate-y-0.5 hover:!border-line-strong md:w-auto"
              >
                <p className="text-xs font-semibold" style={{ color: categoryColor(s.category) }}>
                  {getCategory(s.category)?.label}
                </p>
                <p className="mt-1 font-semibold leading-snug">{s.title}</p>
                <p className="mt-2 line-clamp-2 text-sm text-muted">{s.questions[0]}</p>
              </Link>
            ))}
          </div>
        </section>
      )}

      <form action="/situationer" className="mb-4">
        {valj && <input type="hidden" name="valj" value={valj} />}
        {niva && <input type="hidden" name="niva" value={niva} />}
        <input type="hidden" name="flik" value={tab.key} />
        {showAll && <input type="hidden" name="alla" value="1" />}
        <label className="sr-only" htmlFor="q">
          Sök situation
        </label>
        <input
          id="q"
          name="q"
          defaultValue={q}
          placeholder="Sök, t.ex. kliver, linjespelare, kontring"
          className="h-12 w-full rounded-2xl border border-line-strong bg-[#050a16]/50 px-4 shadow-[inset_0_2px_6px_rgba(0,0,0,0.25)] backdrop-blur-xl placeholder:text-faint focus:border-lime focus:outline-none"
        />
      </form>

      <nav aria-label="Kategorier" className="-mx-4 mb-3 flex gap-2 overflow-x-auto px-4 pb-1 sm:-mx-6 sm:px-6 lg:mx-0 lg:flex-wrap lg:px-0">
        {TABS.map((t) => (
          <Link
            key={t.key}
            href={withKeep({ flik: t.key, q, alla: showAll ? "1" : "" })}
            aria-current={t.key === tab.key ? "page" : undefined}
            className={cx(
              "shrink-0 rounded-full border px-4 py-2 text-sm font-semibold transition",
              t.key === tab.key ? "btn-lime border-lime" : "btn-glass !border-line text-muted hover:text-text",
            )}
          >
            {t.label}
          </Link>
        ))}
      </nav>

      {tab.side && tab.side !== "general" && (
        <div className="mb-6 flex items-center gap-2 text-sm">
          <span className="text-muted">Visar:</span>
          <Link
            href={withKeep({ flik: tab.key, q })}
            className={cx("rounded-lg px-2 py-1 font-semibold", !showAll ? "bg-surface-3 text-text" : "text-muted")}
          >
            Mina positioner
          </Link>
          <Link
            href={withKeep({ flik: tab.key, q, alla: "1" })}
            className={cx("rounded-lg px-2 py-1 font-semibold", showAll ? "bg-surface-3 text-text" : "text-muted")}
          >
            Alla
          </Link>
        </div>
      )}

      {tab.key === "egna" ? (
        <div className="grid gap-2">
          <ButtonLink href="/situationer/egen/ny" variant="secondary" className="mb-2">
            <PlusIcon className="h-4 w-4" /> Skapa egen situation
          </ButtonLink>
          {customs.length === 0 ? (
            <EmptyState
              title="Inga egna situationer än"
              text="Har du en situation som du vill utveckla men som inte finns i banken? Formulera den själv."
            />
          ) : (
            customs
              .filter((c) => !q || c.title.toLowerCase().includes(q.toLowerCase()))
              .map((c) => (
                <ListLink
                  key={c.id}
                  href={`/situationer/egen/${c.id}`}
                  title={c.title}
                  meta={getCategory(c.category)?.label ?? "Egen"}
                  tint={categoryColor(c.category)}
                />
              ))
          )}
        </div>
      ) : groups.length === 0 ? (
        <EmptyState
          title="Inga situationer hittades"
          text={
            showAll || q ? "Prova ett annat sökord." : "Det finns inga situationer för dina positioner här. Prova att visa alla."
          }
          action={
            !showAll ? (
              <ButtonLink href={withKeep({ flik: tab.key, q, alla: "1" })} variant="secondary" size="sm">
                Visa alla
              </ButtonLink>
            ) : undefined
          }
        />
      ) : (
        <div className="grid gap-7">
          {groups.map(({ category, items }) => (
            <section key={category.key}>
              <h2 className="flex items-center gap-2 font-display text-lg font-bold uppercase tracking-wide">
                <span aria-hidden className="h-2.5 w-2.5 rounded-full" style={{ background: categoryColor(category.key) }} />
                {category.label}
              </h2>
              <p className="mb-2 text-sm text-muted">{category.description}</p>
              <div className="grid gap-2 sm:grid-cols-2">
                {items.map((s) => (
                  <ListLink
                    key={s.slug}
                    href={detailHref(s.slug)}
                    title={s.title}
                    meta={situationPositionText(s)}
                    tint={categoryColor(category.key)}
                  />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}

      <p className="mt-10 text-center text-xs text-faint">
        {SITUATIONS.length} situationer i {CATEGORIES.length} kategorier.
      </p>
    </>
  );
}
