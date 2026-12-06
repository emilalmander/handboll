import type { ReactNode } from "react";
import { Narrow } from "@/components/ui";

/** Spelidentitet – en fråga i taget, hålls smalt. */
export default function Layout({ children }: { children: ReactNode }) {
  return <Narrow>{children}</Narrow>;
}
