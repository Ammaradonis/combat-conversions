"use client";

import * as React from "react";

import { usePathname } from "next/navigation";

import { MakiwaraBoard } from "./makiwara-board";

// Mount the Makiwara Board on every marketing route except booking/admin flows
// where it would compete with the primary action. Per PLAN.md §7.14, the
// widget respects consent settings and never blocks the core page.
const HIDDEN_PREFIXES = ["/book", "/booking", "/admin", "/billing", "/co-browse"];

export function MakiwaraBoardMount() {
  const pathname = usePathname() ?? "/";
  if (HIDDEN_PREFIXES.some((prefix) => pathname.startsWith(prefix))) return null;
  return <MakiwaraBoard pagePath={pathname} />;
}
