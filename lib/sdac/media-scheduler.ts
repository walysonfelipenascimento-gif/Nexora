import type { SDACRuntimeProfile } from "./types";
import { getMediaPolicy } from "./runtime";

type WaitingRequest = {
  resolve: (release: (() => void) | null) => void;
  signal?: AbortSignal;
  abort?: () => void;
};

let active = 0;
const waiting: WaitingRequest[] = [];
let currentLimit = 2;
let profileLimit = 2;
let performancePressure = false;

function recalculateCapacity(): void {
  currentLimit = Math.max(1, profileLimit - (performancePressure ? 1 : 0));
  drain();
}

export function updateMediaCapacity(profile: SDACRuntimeProfile): void {
  profileLimit = getMediaPolicy(profile).maxConcurrentMedia;
  recalculateCapacity();
}

/** Reduce new concurrent playback while the main thread is under sustained pressure. */
export function setPerformancePressure(underPressure: boolean): void {
  if (performancePressure === underPressure) return;
  performancePressure = underPressure;
  recalculateCapacity();
}

function createRelease(): () => void {
  active += 1;
  let released = false;
  return () => {
    if (released) return;
    released = true;
    active = Math.max(0, active - 1);
    drain();
  };
}

function grant(request: WaitingRequest): void {
  if (request.abort) request.signal?.removeEventListener("abort", request.abort);
  if (request.signal?.aborted) {
    request.resolve(null);
    return;
  }
  request.resolve(createRelease());
}

function drain(): void {
  while (active < currentLimit && waiting.length) {
    const request = waiting.shift();
    if (!request) break;
    if (request.signal?.aborted) {
      if (request.abort) request.signal?.removeEventListener("abort", request.abort);
      request.resolve(null);
      continue;
    }
    grant(request);
  }
}

/**
 * Acquire a shared playback slot. Pass an AbortSignal so queued requests can
 * be cancelled when media leaves the viewport or its component unmounts.
 * Always call the returned release function on pause, end, error or cleanup.
 */
export function acquireMediaSlot(signal?: AbortSignal): Promise<(() => void) | null> {
  if (signal?.aborted) return Promise.resolve(null);

  return new Promise((resolve) => {
    const request: WaitingRequest = { resolve, signal };
    if (active < currentLimit) {
      grant(request);
      return;
    }

    request.abort = () => {
      const index = waiting.indexOf(request);
      if (index >= 0) waiting.splice(index, 1);
      if (request.abort) signal?.removeEventListener("abort", request.abort);
      resolve(null);
    };
    signal?.addEventListener("abort", request.abort, { once: true });
    waiting.push(request);
  });
}

export function getMediaSchedulerSnapshot(): Readonly<{ active: number; queued: number; limit: number }> {
  return { active, queued: waiting.length, limit: currentLimit };
}
