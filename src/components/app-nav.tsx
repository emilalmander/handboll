"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useState, useSyncExternalStore, type ComponentType, type ReactNode, type SVGProps } from "react";
import {
  ActivityIcon,
  BankIcon,
  BoardIcon,
  GridIcon,
  HistoryIcon,
  HomeIcon,
  MatchIcon,
  PlanIcon,
  TeamIcon,
  TrainingIcon,
  UserIcon,
} from "./icons";
import { Logo } from "./logo";
import { cx } from "./ui";

type Icon = ComponentType<SVGProps<SVGSVGElement>>;

/**
 * Appens delar. Varje del har en startsida och kan ha undersidor; menyn kommer
 * ihåg senaste sidan i varje del (se useRemembered), utom där `remember` är false.
 */
type Section = {
  key: string;
  href: string;
  label: string;
  Icon: Icon;
  match: string[];
  accent?: "ember";
  remember?: false;
};

const S = {
  hem: { key: "hem", href: "/hem", label: "Hem", Icon: HomeIcon, match: ["/hem"] },
  traning: { key: "traning", href: "/traning", label: "Träning", Icon: TrainingIcon, match: ["/traning"] },
  match: { key: "match", href: "/match", label: "Match", Icon: MatchIcon, match: ["/match"], accent: "ember" },
  samarbeten: { key: "samarbeten", href: "/samarbeten", label: "Samarbeten", Icon: TeamIcon, match: ["/samarbeten"] },
  // Plan, Veckan och Historik är flikar i samma del.
  plan: { key: "plan", href: "/plan", label: "Plan", Icon: PlanIcon, match: ["/plan", "/vecka", "/historik"] },
  // Situationsbanken öppnas alltid från början, inte i den situation man senast läste.
  situationer: {
    key: "situationer",
    href: "/situationer",
    label: "Situationer",
    Icon: BankIcon,
    match: ["/situationer"],
    remember: false,
  },
  profil: { key: "profil", href: "/profil", label: "Profil", Icon: UserIcon, match: ["/profil"] },
  tranare: { key: "tranare", href: "/tranare", label: "Mina lag", Icon: BoardIcon, match: ["/tranare"] },
} satisfies Record<string, Section>;

/** Mobil och surfplatta: träning och match delar en knapp (sidorna har flikar emellan). */
const ACTIVITY: Section = {
  key: "aktivitet",
  href: "/traning",
  label: "Aktivitet",
  Icon: ActivityIcon,
  match: ["/traning", "/match"],
};

const SIDE: Section[] = [S.hem, S.traning, S.match, S.samarbeten, S.plan, S.situationer];
const COACH_SIDE: Section[] = [S.tranare, S.situationer];

function inSection(pathname: string, s: Section) {
  return s.match.some((p) => pathname === p || pathname.startsWith(p + "/"));
}

// ------------------------------------------------------------------ Minne per del
const STORE = "gameplan-senast";
const ALL: Section[] = [...Object.values(S), ACTIVITY];

/**
 * Kommer ihåg senast besökta sida i varje del under sessionen. Går man till
 * Match → en match → Samarbeten → Match hamnar man på matchen igen. Trycker man
 * på delen man redan är i kommer man till delens startsida.
 */
function useRemembered(pathname: string) {
  const raw = useSyncExternalStore(subscribe, readStore, () => "{}");

  // Spara sidan man är på som senast besökta i sin del.
  useEffect(() => {
    const saved = parse(readStore());
    for (const s of ALL) if (s.remember !== false && inSection(pathname, s)) saved[s.key] = pathname;
    try {
      sessionStorage.setItem(STORE, JSON.stringify(saved));
    } catch {
      /* går bra utan */
    }
    listeners.forEach((l) => l());
  }, [pathname]);

  const memory = useMemo(() => parse(raw), [raw]);
  return (s: Section) => (inSection(pathname, s) || s.remember === false ? s.href : (memory[s.key] ?? s.href));
}

const listeners = new Set<() => void>();
function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}
function readStore(): string {
  try {
    return sessionStorage.getItem(STORE) ?? "{}";
  } catch {
    return "{}";
  }
}
function parse(raw: string): Record<string, string> {
  try {
    const v = JSON.parse(raw);
    return v && typeof v === "object" ? v : {};
  } catch {
    return {};
  }
}

// ------------------------------------------------------------------ Mobil och surfplatta
/**
 * Flytande glasmeny längst ner med fem mål: två på varje sida och en rund,
 * upphöjd Hem-knapp i mitten. På Hem öppnar mittknappen "Alla sidor".
 * Döljs på dator där sidomenyn tar över.
 */
export function BottomNav({ coach = false }: { coach?: boolean }) {
  const pathname = usePathname();
  const hrefFor = useRemembered(pathname);
  // "Alla sidor" är öppen för sidan där den öppnades – byter man sida stängs den.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === pathname;
  const setOpen = (next: boolean) => setOpenOn(next ? pathname : null);

  if (coach) {
    return (
      <nav aria-label="Huvudmeny" className={navShell("w-[min(380px,calc(100%-16px))]")}>
        <ul className="grid grid-cols-3">
          {[S.tranare, S.situationer, S.profil].map((s) => (
            <li key={s.key}>
              <NavItem section={s} href={hrefFor(s)} active={inSection(pathname, s)} />
            </li>
          ))}
        </ul>
      </nav>
    );
  }

  const onHome = inSection(pathname, S.hem);
  const left = [ACTIVITY, S.samarbeten];
  const right = [S.plan, S.situationer];

  return (
    <>
      {open && <AllPages onClose={() => setOpen(false)} hrefFor={hrefFor} />}
      <nav aria-label="Huvudmeny" className={navShell("w-[min(560px,calc(100%-16px))]")}>
        <ul className="grid grid-cols-[1fr_1fr_76px_1fr_1fr] items-end">
          {left.map((s) => (
            <li key={s.key}>
              <NavItem section={s} href={hrefFor(s)} active={inSection(pathname, s)} accent={activityAccent(pathname, s)} />
            </li>
          ))}
          <li className="flex justify-center">
            {onHome ? (
              <button
                type="button"
                aria-expanded={open}
                aria-haspopup="dialog"
                onClick={() => setOpen(!open)}
                className="group flex flex-col items-center gap-1 pb-1.5"
              >
                <HomeOrb active>{open ? <span className="text-2xl leading-none">×</span> : <GridIcon className="h-7 w-7" />}</HomeOrb>
                <span className="text-[11.5px] font-semibold text-lime">{open ? "Stäng" : "Alla sidor"}</span>
              </button>
            ) : (
              <Link href="/hem" className="group flex flex-col items-center gap-1 pb-1.5" aria-label="Hem">
                <HomeOrb>
                  <HomeIcon className="h-7 w-7" />
                </HomeOrb>
                <span className="text-[11.5px] font-semibold text-muted group-hover:text-text">Hem</span>
              </Link>
            )}
          </li>
          {right.map((s) => (
            <li key={s.key}>
              <NavItem section={s} href={hrefFor(s)} active={inSection(pathname, s)} />
            </li>
          ))}
        </ul>
      </nav>
    </>
  );
}

function navShell(width: string) {
  return cx(
    "glass fixed bottom-[calc(env(safe-area-inset-bottom)+10px)] left-1/2 z-40 -translate-x-1/2 rounded-[28px] border !border-line-strong px-1.5 pb-1 pt-1 lg:hidden",
    width,
  );
}

function activityAccent(pathname: string, s: Section): "ember" | undefined {
  return s.key === "aktivitet" && inSection(pathname, S.match) ? "ember" : s.accent;
}

/** Den runda, upphöjda Hem-knappen. */
function HomeOrb({ children, active = false }: { children: ReactNode; active?: boolean }) {
  return (
    <span
      aria-hidden
      className={cx(
        "btn-lime -mt-7 grid h-[62px] w-[62px] place-items-center rounded-full border-4 border-[#060b17] transition group-active:scale-95",
        active ? "shadow-[0_0_0_2px_rgb(198_244_50/0.5),0_14px_30px_-10px_rgb(198_244_50/0.9)]" : "",
      )}
    >
      {children}
    </span>
  );
}

function NavItem({
  section: s,
  href,
  active,
  accent,
}: {
  section: Section;
  href: string;
  active: boolean;
  accent?: "ember";
}) {
  const color = (accent ?? s.accent) === "ember" ? "text-ember" : "text-lime";
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cx(
        "flex min-h-[58px] flex-col items-center justify-center gap-1 rounded-[22px] px-0.5 text-[11px] font-semibold tracking-[-0.015em] transition max-[360px]:text-[10px] sm:text-xs",
        active ? cx(color, "bg-white/10 shadow-[inset_0_1px_0_rgb(255_255_255/0.12)]") : "text-faint hover:text-muted",
      )}
    >
      <s.Icon className="h-[26px] w-[26px]" />
      <span className="max-w-full truncate">{s.label}</span>
    </Link>
  );
}

/** "Alla sidor" – öppnas från Hem-knappen när man redan är på Hem. */
function AllPages({ onClose, hrefFor }: { onClose: () => void; hrefFor: (s: Section) => string }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const pages: { section: Section; href?: string; text: string; tone?: string }[] = [
    { section: S.traning, text: "Dagens fokus och utvärdering", tone: "text-lime" },
    { section: S.match, text: "Matchplan och reflektion", tone: "text-ember" },
    { section: S.samarbeten, text: "Minnesbank med medspelare" },
    { section: S.plan, href: "/plan", text: "Spelidentitet och fokus" },
    { section: { ...S.plan, key: "vecka", label: "Veckan", href: "/vecka" }, href: "/vecka", text: "Veckans fokus" },
    { section: { ...S.plan, key: "historik", label: "Historik", Icon: HistoryIcon, href: "/historik" }, href: "/historik", text: "Din utveckling över tid" },
    { section: S.situationer, text: "Situationsbanken" },
    { section: { ...S.profil, label: "Mina lag" }, href: "/profil/lag", text: "Lag och tränare" },
    { section: S.profil, text: "Profil och data" },
  ];

  return (
    <div role="dialog" aria-label="Alla sidor" className="fixed inset-0 z-40 lg:hidden">
      <button type="button" aria-label="Stäng" onClick={onClose} className="absolute inset-0 bg-black/55 backdrop-blur-[2px]" />
      <div className="glass absolute bottom-[calc(env(safe-area-inset-bottom)+96px)] left-1/2 w-[min(560px,calc(100%-16px))] -translate-x-1/2 rounded-[26px] border !border-line-strong p-3">
        <p className="px-2 pb-2 pt-1 text-xs font-semibold uppercase tracking-[0.14em] text-faint">Alla sidor</p>
        <ul className="grid grid-cols-3 gap-2">
          {pages.map(({ section: s, href, text, tone }) => (
            <li key={s.key + s.label}>
              <Link
                href={href ?? hrefFor(s)}
                onClick={onClose}
                className="btn-glass flex h-full flex-col gap-1.5 rounded-2xl p-3 transition hover:!border-line-strong"
              >
                <s.Icon className={cx("h-6 w-6", tone ?? "text-sky")} />
                <span className="text-sm font-semibold leading-tight">{s.label}</span>
                <span className="text-[11.5px] leading-snug text-faint max-[380px]:hidden">{text}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

// ------------------------------------------------------------------ Dator
/** Dator (≥ 1024 px): fast glas-sidomeny till vänster. */
export function SideNav({ name, initial, coach = false }: { name: string; initial: string; coach?: boolean }) {
  const pathname = usePathname();
  const hrefFor = useRemembered(pathname);
  const profileActive = inSection(pathname, S.profil);
  const items = coach ? COACH_SIDE : SIDE;
  return (
    <aside
      aria-label="Sidomeny"
      className="glass fixed bottom-3.5 left-3.5 top-3.5 z-40 hidden w-[236px] flex-col rounded-[26px] border !border-line-strong p-3 lg:flex"
    >
      <Link href="/hem" aria-label="GAMEPLAN – hem" className="mb-5 px-2.5 pt-2">
        <Logo />
      </Link>
      <nav aria-label="Huvudmeny">
        <ul className="grid gap-1">
          {items.map((s) => {
            const active = inSection(pathname, s);
            const accent = s.accent === "ember" ? "text-ember" : "text-lime";
            return (
              <li key={s.key}>
                <Link
                  href={hrefFor(s)}
                  aria-current={active ? "page" : undefined}
                  className={cx(
                    "flex items-center gap-3 rounded-2xl px-3 py-2.5 text-[15px] font-semibold transition",
                    active
                      ? "bg-white/10 text-text shadow-[inset_0_1px_0_rgb(255_255_255/0.12)]"
                      : "text-muted hover:bg-white/5 hover:text-text",
                  )}
                >
                  <s.Icon className={cx("h-5 w-5", active ? accent : "text-faint")} />
                  {s.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      <div className="mt-auto border-t border-line pt-3">
        <Link
          href={hrefFor(S.profil)}
          aria-current={profileActive ? "page" : undefined}
          className={cx(
            "flex items-center gap-3 rounded-2xl px-2.5 py-2 transition",
            profileActive ? "bg-white/10" : "hover:bg-white/5",
          )}
        >
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-line-strong bg-surface-2 text-sm font-bold">
            {initial}
          </span>
          <span className="min-w-0">
            <span className="block truncate text-sm font-semibold">{name}</span>
            <span className="block text-xs text-faint">{coach ? "Tränare · profil" : "Profil och data"}</span>
          </span>
        </Link>
      </div>
    </aside>
  );
}
