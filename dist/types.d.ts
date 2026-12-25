export type DriftSeverity = "healthy" | "mild" | "fault";
export interface DriftThresholds {
    /** Maximum radial offset considered healthy mechanical tolerance (default: 0.05) */
    healthyMax: number;
    /** Maximum radial offset considered mild wear before active fault (default: 0.12) */
    mildMax: number;
}
export interface StickDriftReading {
    x: number;
    y: number;
    magnitude: number;
    angleDeg: number;
    severity: DriftSeverity;
    recommendedDeadzonePct: number;
}
export interface DriftSessionSummary {
    sampleCount: number;
    meanX: number;
    meanY: number;
    meanRadialOffset: number;
    peakRadialOffset: number;
    jitterRms: number;
    faultSamples: number;
    severity: DriftSeverity;
    recommendedDeadzonePct: number;
}
export type CircularityRating = "excellent" | "good" | "square-gated" | "insufficient";
export interface QuadrantCircularity {
    quadrant: "NE" | "NW" | "SW" | "SE";
    coveredSectors: number;
    avgErrorPct: number;
}
export interface CircularityResult {
    avgErrorPct: number;
    maxOvershootPct: number;
    maxUndershootPct: number;
    coveragePct: number;
    coveredSectors: number;
    totalSectors: number;
    rating: CircularityRating;
    quadrants: QuadrantCircularity[];
}
export type StickSensorType = "potentiometer" | "hall-effect" | "tmr" | "unknown";
export interface GamepadModelProfile {
    vid: string;
    pid: string;
    vendor: string;
    model: string;
    platform: "playstation" | "xbox" | "nintendo" | "pc" | "handheld";
    sensorType: StickSensorType;
    typicalCircularityPct: [number, number];
    defaultDriftLimit: number;
}
export interface IdentifiedGamepad {
    matched: boolean;
    matchMethod: "vid-pid" | "name-pattern" | "unknown";
    vid: string | null;
    pid: string | null;
    rawId: string;
    displayName: string;
    profile: GamepadModelProfile | null;
}
