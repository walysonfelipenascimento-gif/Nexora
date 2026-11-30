import type { SDACRuntimeProfile } from "./types";
import { getMediaPolicy } from "./runtime";

let active = 0;
const waiting: Array<() => void> = [];
let currentLimit = 2;

export function updateMediaCapacity(profile: SDACRuntimeProfile): void {
  currentLimit = getMediaPolicy(profile).maxConcurrentMedia;
  drain();
}

function drain(): void {
  while (active < currentLimit && waiting.length) waiting.shift()?.();
}

/** Acquire a shared playback slot. Release it when media pauses, ends or unmounts. */
export function acquireMediaSlot(): Promise<() => void> {
  return new Promise((resolve) => {
    const grant = () => {
      active += 1;
      let released = false;
      resolve(() => {
        if (released) return;
        released = true;
        active = Math.max(0, active - 1);
        drain();
      });
    };
    if (active < currentLimit) grant();
    else waiting.push(grant);
  });
}

export function getMediaSchedulerSnapshot(): Readonly<{ active: number; queued: number; limit: number }> {
  return { active, queued: waiting.length, limit: currentLimit };
}
