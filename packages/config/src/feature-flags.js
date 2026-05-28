"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FEATURE_FLAGS = void 0;
exports.isFeatureEnabled = isFeatureEnabled;
exports.FEATURE_FLAGS = {
    COMMERCE: true,
    FOOD: true,
    HEALTH: true,
    HOUSING: true,
    EVENTS: true,
    DELIVERY: true,
};
function isFeatureEnabled(flag) {
    return exports.FEATURE_FLAGS[flag];
}
//# sourceMappingURL=feature-flags.js.map