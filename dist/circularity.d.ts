import type { CircularityResult } from "./types.js";
/**
 * 72-sector (5-degree wedge) polar boundary analyzer for 360-degree analog stick
 * circularity testing against the ideal unit circle (r = 1.0).
 */
export declare class CircularityAnalyzer {
    private readonly sectors;
    private readonly maxRadiusBySector;
    private readonly minActivationRadius;
    constructor(sectors?: number, minActivationRadius?: number);
    addSample(x: number, y: number): void;
    getSectorRadii(): Float64Array;
    computeResult(): CircularityResult;
    reset(): void;
}
