import type { ReactNode } from "react";
import { Narrow } from "@/components/ui";

/** Ny matchplan – formulär, hålls smalt. */
export default function Layout({ children }: { children: ReactNode }) {
  return <Narrow>{children}</Narrow>;
}
