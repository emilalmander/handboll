import type { ReactNode } from "react";
import { Narrow } from "@/components/ui";

/** Dagens träning och utvärderingen – ett smalt flöde på alla skärmar. */
export default function Layout({ children }: { children: ReactNode }) {
  return <Narrow>{children}</Narrow>;
}
