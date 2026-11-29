import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

export function cx(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

// ------------------------------------------------------------------ Knappar
type Variant = "primary" | "match" | "secondary" | "ghost" | "danger";
type Size = "sm" | "md" | "lg";

const variantClass: Record<Variant, string> = {
  primary: "bg-lime text-lime-ink hover:brightness-110 active:brightness-95",
  match: "bg-ember text-ember-ink hover:brightness-110 active:brightness-95",
  secondary: "bg-surface-2 text-text border border-line hover:bg-surface-3",
  ghost: "text-muted hover:text-text hover:bg-surface-2",
  danger: "bg-danger-soft text-danger border border-danger/40 hover:bg-danger/20",
};

const sizeClass: Record<Size, string> = {
  sm: "h-9 px-3 text-sm rounded-xl",
  md: "h-11 px-4 text-[15px] rounded-2xl",
  lg: "h-14 px-6 text-base rounded-2xl",
};

export function buttonClass(variant: Variant = "primary", size: Size = "md", extra?: string) {
  return cx(
    "inline-flex items-center justify-center gap-2 font-semibold transition select-none",
    "disabled:opacity-50 disabled:pointer-events-none",
    variantClass[variant],
    sizeClass[size],
    extra,
  );
}

export function Button({
  variant = "primary",
  size = "md",
  className,
  ...props
}: ComponentProps<"button"> & { variant?: Variant; size?: Size }) {
  return <button className={buttonClass(variant, size, className)} {...props} />;
}

export function ButtonLink({
  variant = "primary",
  size = "md",
  className,
  ...props
}: ComponentProps<typeof Link> & { variant?: Variant; size?: Size }) {
  return <Link className={buttonClass(variant, size, className)} {...props} />;
}

// ------------------------------------------------------------------ Layout
export function Card({ className, ...props }: ComponentProps<"div">) {
  return (
    <div className={cx("rounded-[var(--radius-card)] border border-line bg-surface p-5", className)} {...props} />
  );
}

/**
 * Sidrubrik. Med `back` får undersidan en fast "Du är här"-rad med en stor
 * tillbaka-knapp som syns även när man scrollar.
 */
export function PageHeader({
  title,
  eyebrow,
  subtitle,
  back,
  action,
  crumb,
}: {
  title: ReactNode;
  eyebrow?: ReactNode;
  subtitle?: ReactNode;
  back?: { href: string; label: string };
  action?: ReactNode;
  /** Kort namn på sidan i "Du är här"-raden (standard: rubriken). */
  crumb?: string;
}) {
  const here = crumb ?? (typeof title === "string" ? title : "");
  return (
    <>
      {back && (
        <nav
          aria-label="Du är här"
          className="sticky top-14 z-20 -mx-4 -mt-6 mb-5 flex items-center gap-3 border-b border-line bg-bg/95 px-4 py-2 backdrop-blur-lg"
        >
          <Link
            href={back.href}
            className="inline-flex h-10 max-w-[55%] shrink-0 items-center gap-1 rounded-xl border border-line-strong bg-surface-2 pl-2 pr-3.5 text-[15px] font-semibold transition hover:bg-surface-3"
          >
            <svg viewBox="0 0 24 24" fill="none" aria-hidden className="h-5 w-5 shrink-0">
              <path d="m15 18-6-6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span className="truncate">{back.label}</span>
          </Link>
          {here && (
            <span aria-current="page" className="min-w-0 truncate text-sm font-semibold text-muted">
              <span className="hidden font-medium text-faint sm:inline">Du är här: </span>
              {here}
            </span>
          )}
        </nav>
      )}
      <header className="mb-6">
      <div className="flex items-end justify-between gap-4">
        <div className="min-w-0">
          {eyebrow && (
            <p className="mb-1 text-xs font-semibold uppercase tracking-[0.14em] text-lime">{eyebrow}</p>
          )}
          <h1 className="font-display text-[34px] font-bold uppercase leading-[0.95] tracking-tight">
            {title}
          </h1>
          {subtitle && <p className="mt-2 text-[15px] text-muted">{subtitle}</p>}
        </div>
        {action}
      </div>
    </header>
    </>
  );
}

export function SectionTitle({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="mb-3 mt-8 flex items-center justify-between gap-3 first:mt-0">
      <h2 className="font-display text-lg font-bold uppercase tracking-wide text-text">{children}</h2>
      {action}
    </div>
  );
}

export function EmptyState({
  title,
  text,
  action,
}: {
  title: string;
  text?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="rounded-[var(--radius-card)] border border-dashed border-line-strong p-6 text-center">
      <p className="font-semibold">{title}</p>
      {text && <p className="mt-1 text-sm text-muted">{text}</p>}
      {action && <div className="mt-4 flex justify-center">{action}</div>}
    </div>
  );
}

// ------------------------------------------------------------------ Formulär
export function Label({ htmlFor, children, hint }: { htmlFor?: string; children: ReactNode; hint?: ReactNode }) {
  return (
    <label htmlFor={htmlFor} className="mb-1.5 block">
      <span className="text-[15px] font-semibold">{children}</span>
      {hint && <span className="mt-0.5 block text-sm font-normal text-muted">{hint}</span>}
    </label>
  );
}

const inputBase =
  "w-full rounded-2xl border border-line bg-surface-2 px-4 text-text placeholder:text-faint " +
  "focus:border-lime focus:outline-none focus:ring-2 focus:ring-lime/30 transition";

export function Input({ className, ...props }: ComponentProps<"input">) {
  return <input className={cx(inputBase, "h-12", className)} {...props} />;
}

export function Textarea({ className, rows = 3, ...props }: ComponentProps<"textarea">) {
  return <textarea rows={rows} className={cx(inputBase, "py-3 leading-relaxed", className)} {...props} />;
}

export function Select({ className, ...props }: ComponentProps<"select">) {
  return <select className={cx(inputBase, "h-12 appearance-none", className)} {...props} />;
}

export function FieldError({ children }: { children?: ReactNode }) {
  if (!children) return null;
  return <p className="mt-1.5 text-sm text-danger">{children}</p>;
}

export function FormMessage({ error, success }: { error?: string | null; success?: string | null }) {
  if (error) {
    return (
      <p role="alert" className="rounded-2xl border border-danger/40 bg-danger-soft px-4 py-3 text-sm text-danger">
        {error}
      </p>
    );
  }
  if (success) {
    return (
      <p role="status" className="rounded-2xl border border-lime/40 bg-lime-soft px-4 py-3 text-sm text-lime">
        {success}
      </p>
    );
  }
  return null;
}

// ------------------------------------------------------------------ Märken
type Tone = "lime" | "ember" | "sky" | "amber" | "neutral";

const toneClass: Record<Tone, string> = {
  lime: "bg-lime-soft text-lime border-lime/30",
  ember: "bg-ember-soft text-ember border-ember/30",
  sky: "bg-sky-soft text-sky border-sky/30",
  amber: "bg-amber-soft text-amber border-amber/30",
  neutral: "bg-surface-2 text-muted border-line",
};

export function Badge({ tone = "neutral", children, className }: { tone?: Tone; children: ReactNode; className?: string }) {
  return (
    <span
      className={cx(
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold",
        toneClass[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

export function ChevronRight({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden className={cx("h-5 w-5 shrink-0", className)}>
      <path d="M7.5 4.5 13 10l-5.5 5.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Klickbar rad i en lista. */
export function ListLink({
  href,
  title,
  meta,
  leading,
  trailing,
}: {
  href: string;
  title: ReactNode;
  meta?: ReactNode;
  leading?: ReactNode;
  trailing?: ReactNode;
}) {
  return (
    <Link
      href={href}
      className="flex items-center gap-3 rounded-2xl border border-line bg-surface px-4 py-3.5 transition hover:border-line-strong hover:bg-surface-2"
    >
      {leading}
      <div className="min-w-0 flex-1">
        <p className="truncate font-semibold">{title}</p>
        {meta && <p className="mt-0.5 truncate text-sm text-muted">{meta}</p>}
      </div>
      {trailing ?? <ChevronRight className="text-faint" />}
    </Link>
  );
}
