import { cx } from "./ui";

/** GAMEPLAN-logotyp: ett stiliserat målområde (6 m-båge) med en pil framåt. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden className={cx("h-7 w-7", className)}>
      <rect width="32" height="32" rx="9" fill="#c6f432" />
      <path d="M7 23a9 9 0 0 1 18 0" fill="none" stroke="#0c1400" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M16 18V8m0 0-3.5 3.5M16 8l3.5 3.5" fill="none" stroke="#0c1400" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cx("inline-flex items-center gap-2", className)}>
      <LogoMark />
      <span className="font-display text-xl font-extrabold uppercase tracking-[0.08em]">Gameplan</span>
    </span>
  );
}
