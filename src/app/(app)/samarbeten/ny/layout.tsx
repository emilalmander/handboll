import type { ReactNode } from "react";
import { Narrow } from "@/components/ui";

/** Ny medspelare – formulär, hålls smalt. */
export default function Layout({ children }: { children: ReactNode }) {
  return <Narrow>{children}</Narrow>;
}
