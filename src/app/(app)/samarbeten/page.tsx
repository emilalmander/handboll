import type { Metadata } from "next";
import Link from "next/link";
import { PlusIcon } from "@/components/icons";
import { ButtonLink, EmptyState, FormMessage, PageHeader, cx } from "@/components/ui";
import { requireProfile } from "@/lib/auth";
import { getTeammates, type TeammateWithPlays } from "@/lib/data/samarbeten";
import { teammateMeta, teammateTitle, type PlayStatus } from "@/lib/samarbeten";
import { PlayChip, ShirtBadge, StatusLegend } from "@/components/team-plays";

export const metadata: Metadata = { title: "Samarbeten" };

type View = "spelare" | "samarbete";
type Filter = "alla" | "funkar" | "testar";

const FILTERS: { key: Filter; label: string; statuses: PlayStatus[] }[] = [
  { key: "alla", label: "Alla", statuses: ["works", "testing"] },
  { key: "funkar", label: "Funkar", statuses: ["works"] },
  { key: "testar", label: "Testar", statuses: ["testing"] },
];

function norm(s: string | null | undefined) {
  return (s ?? "").toLocaleLowerCase("sv");
}

export default async function TeamPlaysPage({ searchParams }: PageProps<"/samarbeten">) {
  await requireProfile();
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim() : "";
  const view: View = sp.visa === "samarbete" ? "samarbete" : "spelare";
  const filter = FILTERS.find((f) => f.key === sp.status) ?? FILTERS[0];
  const ctx = sp.i === "match" ? "match" : "";

  const teammates = await getTeammates();

  const href = (next: Partial<{ visa: View; status: Filter; q: string }>) => {
    const p = new URLSearchParams();
    const v = next.visa ?? view;
    const s = next.status ?? filter.key;
    const query = next.q ?? q;
    if (v !== "spelare") p.set("visa", v);
    if (s !== "alla") p.set("status", s);
    if (query) p.set("q", query);
    if (ctx) p.set("i", ctx);
    const str = p.toString();
    return `/samarbeten${str ? `?${str}` : ""}`;
  };
  const teammateHref = (id: string) => `/samarbeten/${id}${ctx ? `?i=${ctx}` : ""}`;

  // Sök på medspelare (nummer, namn, typ) eller på samarbetets namn.
  const nq = norm(q);
  const visible = teammates
    .map((t) => {
      const teammateHit =
        !nq || norm(teammateTitle(t)).includes(nq) || norm(t.role).includes(nq) || String(t.shirt_number ?? "") === nq;
      const plays = t.plays.filter(
        (p) => filter.statuses.includes(p.status as PlayStatus) && (teammateHit || norm(p.name).includes(nq)),
      );
      const dropped = t.plays.filter((p) => p.status === "dropped").length;
      return { t, plays, dropped, hit: teammateHit || plays.length > 0 };
    })
    .filter((x) => x.hit && (filter.key === "alla" || x.plays.length > 0));

  // Per samarbete: "Hjarup" → alla medspelare man kör det med.
  const byPlay = new Map<string, { name: string; rows: { t: TeammateWithPlays; status: PlayStatus }[] }>();
  for (const { t, plays } of visible) {
    for (const p of plays) {
      const key = norm(p.name);
      const entry = byPlay.get(key) ?? { name: p.name, rows: [] };
      entry.rows.push({ t, status: p.status as PlayStatus });
      byPlay.set(key, entry);
    }
  }
  const playGroups = [...byPlay.values()].sort((a, b) => a.name.localeCompare(b.name, "sv"));

  return (
    <>
      <PageHeader
        eyebrow="Minnesbank"
        title="Samarbeten"
        subtitle="Testa på träning och match. Behåll det som funkar – ta bort det som inte gör det."
        action={
          teammates.length > 0 && (
            <ButtonLink href="/samarbeten/ny" size="sm" className="shrink-0">
              <PlusIcon className="h-4 w-4" /> Medspelare
            </ButtonLink>
          )
        }
      />

      {sp.borttagen && (
        <div className="mb-5">
          <FormMessage success="Medspelaren och samarbetena är borttagna." />
        </div>
      )}

      {teammates.length === 0 ? (
        <EmptyState
          title="Bygg upp dina samarbeten"
          text={
            <>
              Lägg till en medspelare och de samarbeten ni kör – eller vill testa. Till exempel{" "}
              <span className="text-text">#6 – Wanne, Aranäs, Hjarup</span>.
            </>
          }
          action={
            <ButtonLink href="/samarbeten/ny">
              <PlusIcon className="h-4 w-4" /> Lägg till medspelare
            </ButtonLink>
          }
        />
      ) : (
        <>
          <form action="/samarbeten" className="mb-3">
            {view !== "spelare" && <input type="hidden" name="visa" value={view} />}
            {filter.key !== "alla" && <input type="hidden" name="status" value={filter.key} />}
            {ctx && <input type="hidden" name="i" value={ctx} />}
            <label className="sr-only" htmlFor="q">
              Sök samarbete eller medspelare
            </label>
            <input
              id="q"
              name="q"
              type="search"
              defaultValue={q}
              placeholder="Sök, t.ex. Wanne eller 6"
              className="h-12 w-full rounded-2xl border border-line-strong bg-[#050a16]/50 px-4 shadow-[inset_0_2px_6px_rgba(0,0,0,0.25)] backdrop-blur-xl placeholder:text-faint focus:border-lime focus:outline-none"
            />
          </form>

          <div className="mb-5 flex flex-wrap items-center gap-2">
            <nav aria-label="Visa" className="glass inline-grid grid-cols-2 gap-1 rounded-2xl border p-1">
              {(
                [
                  ["spelare", "Per medspelare"],
                  ["samarbete", "Per samarbete"],
                ] as const
              ).map(([key, label]) => (
                <Link
                  key={key}
                  href={href({ visa: key })}
                  aria-current={view === key ? "page" : undefined}
                  className={cx(
                    "rounded-xl px-3 py-1.5 text-center text-sm font-semibold transition",
                    view === key
                      ? "bg-white/12 text-text shadow-[inset_0_1px_0_rgb(255_255_255/0.12)]"
                      : "text-muted hover:text-text",
                  )}
                >
                  {label}
                </Link>
              ))}
            </nav>
            <nav aria-label="Filtrera" className="flex gap-2">
              {FILTERS.map((f) => (
                <Link
                  key={f.key}
                  href={href({ status: f.key })}
                  aria-current={f.key === filter.key ? "page" : undefined}
                  className={cx(
                    "rounded-full border px-3.5 py-1.5 text-sm font-semibold transition",
                    f.key === filter.key ? "btn-lime border-lime" : "btn-glass !border-line text-muted hover:text-text",
                  )}
                >
                  {f.label}
                </Link>
              ))}
            </nav>
          </div>

          {visible.length === 0 ? (
            <EmptyState title="Inget hittades" text="Prova ett annat sökord eller filter." />
          ) : view === "spelare" ? (
            <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {visible.map(({ t, plays, dropped }) => (
                <li key={t.id}>
                  <Link
                    href={teammateHref(t.id)}
                    className="glass flex h-full flex-col gap-3 rounded-[var(--radius-card)] border p-4 transition hover:-translate-y-0.5 hover:!border-line-strong"
                  >
                    <div className="flex items-center gap-3">
                      <ShirtBadge number={t.shirt_number} name={t.name} />
                      <div className="min-w-0">
                        <p className="truncate text-lg font-bold leading-tight">{teammateTitle(t)}</p>
                        {teammateMeta(t) && <p className="truncate text-sm text-muted">{teammateMeta(t)}</p>}
                      </div>
                    </div>
                    {plays.length > 0 ? (
                      <div className="flex flex-wrap gap-1.5">
                        {plays.map((p) => (
                          <PlayChip key={p.id} name={p.name} status={p.status as PlayStatus} />
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-faint">Inga samarbeten än – lägg till ett.</p>
                    )}
                    {dropped > 0 && filter.key === "alla" && (
                      <p className="mt-auto text-xs text-faint">
                        {dropped} borttaget{dropped > 1 ? "a" : ""}
                      </p>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {playGroups.map((g) => (
                <li key={g.name} className="glass rounded-[var(--radius-card)] border p-4">
                  <p className="font-display text-xl font-bold uppercase leading-tight">{g.name}</p>
                  <ul className="mt-2 grid gap-1.5">
                    {g.rows.map(({ t, status }) => (
                      <li key={t.id}>
                        <Link
                          href={teammateHref(t.id)}
                          className="flex items-center justify-between gap-2 rounded-xl px-2 py-1.5 transition hover:bg-white/5"
                        >
                          <span className="min-w-0 truncate font-semibold">
                            {teammateTitle(t)}
                            {t.role && <span className="font-normal text-muted"> · {t.role}</span>}
                          </span>
                          <span
                            className={cx(
                              "shrink-0 text-xs font-semibold",
                              status === "works" ? "text-lime" : "text-sky",
                            )}
                          >
                            {status === "works" ? "Funkar" : "Testar"}
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ul>
          )}

          <div className="mt-5">
            <StatusLegend />
          </div>
        </>
      )}
    </>
  );
}
