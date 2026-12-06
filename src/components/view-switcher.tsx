"use client";

/**
 * TILLFÄLLIGT: vyväljare (Auto / Mobil / iPad / Dator).
 *
 * Gör det möjligt att se mobil-, surfplatte- och datorlayouten på en stor
 * skärm. Sidan ligger i en "enhetsram" (#device i src/app/layout.tsx) med vald
 * storlek, och skärmreglerna (@media) räknas om för den bredden. På smala
 * skärmar (riktiga mobiler) syns varken väljare eller ram.
 *
 * Ta bort: radera den här filen, <ViewSwitcher /> och ram-elementen i
 * src/app/layout.tsx samt avsnittet "Vyväljare" i globals.css.
 */

import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { cx } from "./ui";

type Mode = "auto" | "mobil" | "ipad" | "dator";

const SIZES: Record<Exclude<Mode, "auto">, { w: number; h: number; label: string }> = {
  mobil: { w: 390, h: 844, label: "iPhone, 390 × 844" },
  ipad: { w: 820, h: 1180, label: "iPad stående, 820 × 1180" },
  dator: { w: 1440, h: 900, label: "Dator, 1440 × 900" },
};
const STORE = "gameplan-view";
const BAR = 60;
const MIN_WIDE = 720;

/** Utvärderar en mediaregel som bara handlar om bredd. null = rör inte regeln. */
export function widthMatches(text: string, w: number): boolean | null {
  const px = (n: number, unit: string) => (unit === "px" ? n : n * 16);
  let any = false;
  for (const alt of text.split(",")) {
    let ok = true;
    for (const raw of alt.split(/\band\b/)) {
      const part = raw.trim().toLowerCase();
      if (!part || part === "screen" || part === "all" || part === "only screen") continue;
      let m = part.match(/^\(\s*(min|max)-width\s*:\s*([\d.]+)(px|rem|em)\s*\)$/);
      if (m) {
        const v = px(Number(m[2]), m[3]);
        ok = ok && (m[1] === "min" ? w >= v : w <= v);
        continue;
      }
      m = part.match(/^\(\s*width\s*(>=|<=|>|<)\s*([\d.]+)(px|rem|em)\s*\)$/);
      if (m) {
        const v = px(Number(m[2]), m[3]);
        const cmp: Record<string, boolean> = { ">=": w >= v, "<=": w <= v, ">": w > v, "<": w < v };
        ok = ok && cmp[m[1]];
        continue;
      }
      return null;
    }
    any = any || ok;
  }
  return any;
}

const original = new WeakMap<CSSMediaRule, string>();

function eachMediaRule(rules: CSSRuleList, fn: (r: CSSMediaRule) => void) {
  for (const r of Array.from(rules)) {
    if (r instanceof CSSMediaRule) fn(r);
    const nested = (r as CSSGroupingRule).cssRules;
    if (nested) eachMediaRule(nested, fn);
  }
}

/** Sätter alla bredd-regler som om skärmen vore `width` px bred (null = återställ). */
function applyMedia(width: number | null) {
  for (const sheet of Array.from(document.styleSheets)) {
    let rules: CSSRuleList;
    try {
      rules = sheet.cssRules;
    } catch {
      continue; // stilmallar från en annan domän
    }
    eachMediaRule(rules, (r) => {
      if (!original.has(r)) original.set(r, r.media.mediaText);
      const text = original.get(r)!;
      if (width === null) {
        if (r.media.mediaText !== text) r.media.mediaText = text;
        return;
      }
      const hit = widthMatches(text, width);
      if (hit !== null) r.media.mediaText = hit ? "all" : "not all";
    });
  }
}

const ICONS: Record<Exclude<Mode, "auto">, React.ReactNode> = {
  mobil: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden className="h-4 w-4">
      <rect x="7" y="2.5" width="10" height="19" rx="2.5" />
      <path d="M11 18.5h2" />
    </svg>
  ),
  ipad: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden className="h-4 w-4">
      <rect x="4.5" y="2.5" width="15" height="19" rx="2.5" />
      <path d="M11 18.5h2" />
    </svg>
  ),
  dator: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden className="h-4 w-4">
      <rect x="2.5" y="4" width="19" height="12.5" rx="2" />
      <path d="M8 20h8M12 16.5V20" />
    </svg>
  ),
};

export function ViewSwitcher() {
  const [mode, setMode] = useState<Mode>("auto");
  const [wide, setWide] = useState(false);
  const [caption, setCaption] = useState("");
  const modeRef = useRef<Mode>("auto");
  const pathname = usePathname();

  // Ny sida: börja högst upp i ramen (fönstret sköter sig självt utan ram).
  useEffect(() => {
    const scroller = document.getElementById("device-scroll");
    if (scroller && document.documentElement.dataset.stage) requestAnimationFrame(() => (scroller.scrollTop = 0));
  }, [pathname]);

  const layout = useCallback(() => {
    const html = document.documentElement;
    const device = document.getElementById("device");
    const scroller = document.getElementById("device-scroll");
    if (!device || !scroller) return;
    const current = modeRef.current;
    const isWide = window.innerWidth >= MIN_WIDE;
    setWide(isWide);
    if (current === "auto" && !isWide) {
      delete html.dataset.stage;
      delete html.dataset.view;
      device.removeAttribute("style");
      applyMedia(null);
      setCaption("");
      return;
    }
    html.dataset.stage = current;
    if (current === "auto") {
      delete html.dataset.view;
      applyMedia(null);
      device.style.width = `${window.innerWidth}px`;
      device.style.height = `${window.innerHeight - BAR}px`;
      device.style.transform = "translateZ(0)";
      setCaption("");
    } else {
      const { w, h, label } = SIZES[current];
      const k = Math.min(1, (window.innerWidth - 40) / w, (window.innerHeight - BAR - 36) / h);
      html.dataset.view = current;
      applyMedia(w);
      device.style.width = `${w}px`;
      device.style.height = `${h}px`;
      device.style.transform = `translateZ(0) scale(${k.toFixed(3)})`;
      setCaption(`${label}${k < 1 ? ` – förminskad till ${Math.round(k * 100)} %` : ""}`);
    }
  }, []);

  // Läs sparat val och lyssna på storleksändringar och nya stilmallar (t.ex. vid utveckling).
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORE) as Mode | null;
      if (saved && (saved === "auto" || saved in SIZES)) modeRef.current = saved;
    } catch {
      /* går bra utan */
    }
    setMode(modeRef.current);
    layout();
    const observer = new MutationObserver(() => layout());
    observer.observe(document.head, { childList: true });
    window.addEventListener("resize", layout);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", layout);
    };
  }, [layout]);

  function choose(next: Mode) {
    const scroller = document.getElementById("device-scroll");
    const top = scroller && document.documentElement.dataset.stage ? scroller.scrollTop : window.scrollY;
    modeRef.current = next;
    setMode(next);
    layout();
    if (scroller && document.documentElement.dataset.stage) scroller.scrollTop = top;
    try {
      localStorage.setItem(STORE, next);
    } catch {
      /* går bra utan */
    }
  }

  if (!wide && mode === "auto") return null;

  return (
    <>
      <div
        role="group"
        aria-label="Visa som"
        className="glass fixed left-1/2 top-2.5 z-[1000] inline-flex -translate-x-1/2 items-center gap-1 rounded-2xl border !border-line-strong py-1 pl-3 pr-1 text-[13px] font-semibold text-muted"
      >
        <span className="mr-1 whitespace-nowrap">Visa som</span>
        {(["auto", "mobil", "ipad", "dator"] as Mode[]).map((m) => (
          <button
            key={m}
            type="button"
            aria-pressed={mode === m}
            onClick={() => choose(m)}
            className={cx(
              "inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl px-3 py-1.5 transition",
              mode === m ? "btn-lime" : "hover:bg-white/5 hover:text-text",
            )}
          >
            {m !== "auto" && ICONS[m]}
            {m === "auto" ? "Auto" : m === "mobil" ? "Mobil" : m === "ipad" ? "iPad" : "Dator"}
          </button>
        ))}
      </div>
      {caption && (
        <p className="fixed bottom-2.5 left-1/2 z-[1000] -translate-x-1/2 whitespace-nowrap text-xs text-faint">{caption}</p>
      )}
    </>
  );
}

/** Skrollar till toppen – i vyväljarens ram skrollar ramen, annars fönstret. */
export function scrollPageToTop() {
  const scroller = document.getElementById("device-scroll");
  if (scroller && document.documentElement.dataset.stage) scroller.scrollTo({ top: 0, behavior: "smooth" });
  else window.scrollTo({ top: 0, behavior: "smooth" });
}
