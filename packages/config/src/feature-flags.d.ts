export declare const FEATURE_FLAGS: {
    readonly COMMERCE: true;
    readonly FOOD: true;
    readonly HEALTH: true;
    readonly HOUSING: true;
    readonly EVENTS: true;
    readonly DELIVERY: true;
};
export type FeatureFlag = keyof typeof FEATURE_FLAGS;
export declare function isFeatureEnabled(flag: FeatureFlag): boolean;
