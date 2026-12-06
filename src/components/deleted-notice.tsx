"use client";

import { useSearchParams } from "next/navigation";

export function DeletedNotice() {
  const params = useSearchParams();
  if (params.get("raderad") !== "1") return null;
  return (
    <p role="status" className="mt-6 rounded-2xl border border-lime/40 bg-lime-soft px-4 py-3 text-sm text-lime">
      Ditt konto och all din data är raderad.
    </p>
  );
}
