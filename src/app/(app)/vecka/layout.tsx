import type { ReactNode } from "react";
import { Narrow } from "@/components/ui";

/** Veckans fokus – formulär, hålls smalt. */
export default function Layout({ children }: { children: ReactNode }) {
  return <Narrow>{children}</Narrow>;
}
