export const FEATURE_FLAGS = {
  COMMERCE: true,
  FOOD: true,
  HEALTH: true,
  HOUSING: true,
  EVENTS: true,
  DELIVERY: true,
} as const;

export type FeatureFlag = keyof typeof FEATURE_FLAGS;

export function isFeatureEnabled(flag: FeatureFlag): boolean {
  return FEATURE_FLAGS[flag];
}
