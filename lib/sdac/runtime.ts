import type { SDACDeviceTier, SDACMediaPolicy, SDACNetworkTier, SDACRuntimeProfile } from "./types";

type NavigatorHints = Navigator & {
  deviceMemory?: number;
  connection?: { effectiveType?: string; saveData?: boolean; addEventListener?: (type: "change", listener: () => void) => void; removeEventListener?: (type: "change", listener: () => void) => void };
};

export function classifyDevice(memoryGb: number | null, cores: number | null): SDACDeviceTier {
  if ((memoryGb !== null && memoryGb <= 4) || (cores !== null && cores <= 4)) return "efficient";
  if ((memoryGb !== null && memoryGb <= 6) || (cores !== null && cores <= 6)) return "balanced";
  return "capable";
}

export function classifyNetwork(type?: string, saveData = false): SDACNetworkTier {
  if (saveData || type === "slow-2g" || type === "2g" || type === "3g") return "constrained";
  if (type === "4g") return "fast";
  return "standard";
}

export function createRuntimeProfile(nav: NavigatorHints, reducedMotion: boolean): SDACRuntimeProfile {
  const memoryGb = typeof nav.deviceMemory === "number" ? nav.deviceMemory : null;
  const logicalCores = typeof nav.hardwareConcurrency === "number" ? nav.hardwareConcurrency : null;
  const saveData = nav.connection?.saveData === true;
  return { deviceTier: classifyDevice(memoryGb, logicalCores), networkTier: classifyNetwork(nav.connection?.effectiveType, saveData), motionPreference: reducedMotion ? "reduced" : "full", memoryGb, logicalCores, saveData };
}

export function getMediaPolicy(profile: SDACRuntimeProfile): SDACMediaPolicy {
  const constrained = profile.deviceTier === "efficient" || profile.networkTier === "constrained";
  if (constrained) return { maxConcurrentMedia: 1, preload: "none", allowDecorativeMotion: profile.motionPreference === "full" };
  if (profile.deviceTier === "balanced") return { maxConcurrentMedia: 2, preload: "metadata", allowDecorativeMotion: profile.motionPreference === "full" };
  return { maxConcurrentMedia: 3, preload: "metadata", allowDecorativeMotion: profile.motionPreference === "full" };
}

export function applyRuntimeProfile(profile: SDACRuntimeProfile): void {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  const media = getMediaPolicy(profile);
  root.dataset.sdacDevice = profile.deviceTier;
  root.dataset.sdacNetwork = profile.networkTier;
  root.dataset.sdacMotion = profile.motionPreference;
  root.dataset.sdacMediaLimit = String(media.maxConcurrentMedia);
  root.dataset.sdacPreload = media.preload;
}

export function getCurrentRuntimeProfile(): SDACRuntimeProfile | null {
  if (typeof navigator === "undefined" || typeof window === "undefined") return null;
  const reducedMotion = typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  return createRuntimeProfile(navigator as NavigatorHints, reducedMotion);
}
