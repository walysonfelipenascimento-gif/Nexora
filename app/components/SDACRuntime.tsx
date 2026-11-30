"use client";

import { useEffect } from "react";
import { applyRuntimeProfile, createRuntimeProfile } from "../../lib/sdac/runtime";
import { updateMediaCapacity } from "../../lib/sdac/media-scheduler";

type NavigatorHints = Navigator & {
  deviceMemory?: number;
  connection?: { effectiveType?: string; saveData?: boolean; addEventListener?: (type: "change", listener: () => void) => void; removeEventListener?: (type: "change", listener: () => void) => void };
};

export default function SDACRuntime() {
  useEffect(() => {
    const nav = navigator as NavigatorHints;
    const motion = typeof window.matchMedia === "function" ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
    const refresh = () => {
      const profile = createRuntimeProfile(nav, motion?.matches ?? false);
      applyRuntimeProfile(profile);
      updateMediaCapacity(profile);
    };
    refresh();
    motion?.addEventListener?.("change", refresh);
    nav.connection?.addEventListener?.("change", refresh);
    let observer: PerformanceObserver | undefined;
    let longTasks = 0;
    try {
      if (typeof PerformanceObserver !== "undefined" && PerformanceObserver.supportedEntryTypes?.includes("longtask")) {
        observer = new PerformanceObserver((list) => {
          longTasks += list.getEntries().length;
          document.documentElement.dataset.sdacMainThread = longTasks >= 3 ? "busy" : "responsive";
        });
        observer.observe({ type: "longtask", buffered: true });
      }
    } catch { /* PerformanceObserver is optional and browser-dependent. */ }
    return () => {
      motion?.removeEventListener?.("change", refresh);
      nav.connection?.removeEventListener?.("change", refresh);
      observer?.disconnect();
      for (const key of ["sdacDevice", "sdacNetwork", "sdacMotion", "sdacMediaLimit", "sdacPreload", "sdacMainThread"]) delete document.documentElement.dataset[key];
    };
  }, []);
  return null;
}
