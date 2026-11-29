"use client";

import { useEffect, useId, useMemo, useState } from "react";
import { followUpQuestions, type Prompt } from "@/lib/coach/questions";
import { Label, Textarea } from "./ui";

/**
 * Textfält som ställer korta följdfrågor när spelaren har skrivit något.
 * Frågorna är förslag att fundera på – spelaren kan utveckla sitt svar,
 * svara kort eller dölja frågorna.
 */
export function ReflectiveTextarea({
  name,
  prompt,
  area,
  label,
  hint,
  optional,
  defaultValue,
  placeholder,
  rows = 3,
  maxLength = 2000,
  error,
}: {
  name: string;
  prompt: Prompt;
  area?: string | null;
  label?: React.ReactNode;
  hint?: React.ReactNode;
  optional?: boolean;
  defaultValue?: string | null;
  placeholder?: string;
  rows?: number;
  maxLength?: number;
  error?: string;
}) {
  const id = useId();
  const [value, setValue] = useState(defaultValue ?? "");
  const [settled, setSettled] = useState(value);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setSettled(value), 1200);
    return () => clearTimeout(t);
  }, [value]);

  const questions = useMemo(() => followUpQuestions({ prompt, text: settled, area }), [prompt, settled, area]);
  // Frågorna visas efter en paus i skrivandet – aldrig när fältet tappar
  // fokus, eftersom det skulle flytta knappen som spelaren just trycker på.
  const visible = !hidden && questions.length > 0 && settled !== (defaultValue ?? "") && settled.trim().length > 0;

  return (
    <div>
      {label && (
        <Label htmlFor={id} hint={hint} optional={optional}>
          {label}
        </Label>
      )}
      <Textarea
        id={id}
        name={name}
        rows={rows}
        maxLength={maxLength}
        placeholder={placeholder}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        aria-describedby={visible ? `${id}-q` : undefined}
      />
      {error && <p className="mt-1.5 text-sm text-danger">{error}</p>}
      {visible && (
        <div id={`${id}-q`} className="mt-2 rounded-2xl border border-sky/25 bg-sky-soft px-4 py-3" aria-live="polite">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-sky">Fundera vidare</p>
            <button
              type="button"
              onClick={() => setHidden(true)}
              className="text-xs font-semibold text-muted hover:text-text"
            >
              Dölj
            </button>
          </div>
          <ul className="mt-1.5 space-y-1 text-sm text-text/90">
            {questions.map((q) => (
              <li key={q} className="flex gap-2">
                <span aria-hidden className="text-sky">
                  ?
                </span>
                {q}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
