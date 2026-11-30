export type SDACDeviceTier = "efficient" | "balanced" | "capable";
export type SDACNetworkTier = "constrained" | "standard" | "fast";
export type SDACMotionPreference = "reduced" | "full";

export type SDACRuntimeProfile = {
  deviceTier: SDACDeviceTier;
  networkTier: SDACNetworkTier;
  motionPreference: SDACMotionPreference;
  memoryGb: number | null;
  logicalCores: number | null;
  saveData: boolean;
};

export type SDACMediaPolicy = {
  maxConcurrentMedia: 1 | 2 | 3;
  preload: "none" | "metadata";
  allowDecorativeMotion: boolean;
};
