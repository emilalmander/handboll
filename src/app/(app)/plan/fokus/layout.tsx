import type { ReactNode } from "react";
import { Narrow } from "@/components/ui";

/** Fokusområden (nytt och detalj) – hålls smalt. */
export default function Layout({ children }: { children: ReactNode }) {
  return <Narrow>{children}</Narrow>;
}
