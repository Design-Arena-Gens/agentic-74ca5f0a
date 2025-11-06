"use client";

import { TrackerProvider } from "@/context/tracker-context";

export function Providers({ children }: { children: React.ReactNode }) {
  return <TrackerProvider>{children}</TrackerProvider>;
}
