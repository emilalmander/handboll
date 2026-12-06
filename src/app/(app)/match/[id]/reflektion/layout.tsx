import type { ReactNode } from "react";
import { Narrow } from "@/components/ui";

/** Matchreflektion – formulär, hålls smalt. */
export default function Layout({ children }: { children: ReactNode }) {
  return <Narrow>{children}</Narrow>;
}
