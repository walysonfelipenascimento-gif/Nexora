"use client";

import { useEffect } from "react";
import { applyRuntimeProfile, createRuntimeProfile } from "../../lib/sdac/runtime";
import { setPerformancePressure, updateMediaCapacity } from "../../lib/sdac/media-scheduler";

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

    // Keep a rolling window instead of counting every long task since page load.
    // This lets SDAC react to sustained pressure and recover after the page settles.
    let longTaskTimes: number[] = [];
    let observer: PerformanceObserver | undefined;
    const evaluatePressure = () => {
      const now = performance.now();
      longTaskTimes = longTaskTimes.filter((time) => now - time <= 5000);
      const underPressure = longTaskTimes.length >= 3;
      document.documentElement.dataset.sdacMainThread = underPressure ? "busy" : "responsive";
      setPerformancePressure(underPressure);
    };
    try {
      if (typeof PerformanceObserver !== "undefined" && PerformanceObserver.supportedEntryTypes?.includes("longtask")) {
        observer = new PerformanceObserver((list) => {
          longTaskTimes.push(...list.getEntries().map((entry) => entry.startTime));
          evaluatePressure();
        });
        observer.observe({ type: "longtask", buffered: true });
      }
    } catch { /* PerformanceObserver is optional and browser-dependent. */ }

    const recoveryCheck = window.setInterval(evaluatePressure, 1500);
    const onVisibilityChange = () => {
      if (document.visibilityState === "hidden") setPerformancePressure(false);
      else refresh();
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      window.clearInterval(recoveryCheck);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      motion?.removeEventListener?.("change", refresh);
      nav.connection?.removeEventListener?.("change", refresh);
      observer?.disconnect();
      setPerformancePressure(false);
      for (const key of ["sdacDevice", "sdacNetwork", "sdacMotion", "sdacMediaLimit", "sdacPreload", "sdacMainThread"]) delete document.documentElement.dataset[key];
    };
  }, []);
  return null;
}
