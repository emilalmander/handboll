import type { ReactNode } from "react";
import { Narrow } from "@/components/ui";

/** Historik – en lång lista, hålls smal för läsbarhet. */
export default function Layout({ children }: { children: ReactNode }) {
  return <Narrow>{children}</Narrow>;
}
