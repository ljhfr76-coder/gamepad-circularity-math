import type { DriftSessionSummary, DriftThresholds, StickDriftReading } from "./types.js";
export declare const DEFAULT_DRIFT_THRESHOLDS: DriftThresholds;
/**
 * Evaluates a single resting analog thumbstick coordinate (x, y in [-1, 1]).
 */
export declare function classifyStickDrift(x: number, y: number, thresholds?: Partial<DriftThresholds>): StickDriftReading;
/**
 * Tracks a resting thumbstick over multiple frames to separate static spring
 * bias from noisy potentiometer jitter spikes.
 */
export declare class StickDriftMonitor {
    private readonly thresholds;
    private readonly xs;
    private readonly ys;
    private peakRadial;
    private faultSamples;
    constructor(thresholds?: Partial<DriftThresholds>);
    addSample(x: number, y: number): StickDriftReading;
    getSummary(): DriftSessionSummary;
    reset(): void;
}
