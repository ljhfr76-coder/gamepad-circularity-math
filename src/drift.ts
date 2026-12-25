import type { DriftSessionSummary, DriftSeverity, DriftThresholds, StickDriftReading } from "./types.js";

export const DEFAULT_DRIFT_THRESHOLDS: DriftThresholds = {
  healthyMax: 0.05,
  mildMax: 0.12,
};

function roundTo(n: number, decimals = 4): number {
  const f = Math.pow(10, decimals);
  return Math.round(n * f) / f;
}

/**
 * Evaluates a single resting analog thumbstick coordinate (x, y in [-1, 1]).
 */
export function classifyStickDrift(
  x: number,
  y: number,
  thresholds: Partial<DriftThresholds> = {}
): StickDriftReading {
  const healthyMax = thresholds.healthyMax ?? DEFAULT_DRIFT_THRESHOLDS.healthyMax;
  const mildMax = thresholds.mildMax ?? DEFAULT_DRIFT_THRESHOLDS.mildMax;

  const sx = Number.isFinite(x) ? x : 0;
  const sy = Number.isFinite(y) ? y : 0;
  const magnitude = Math.hypot(sx, sy);
  let angleDeg = (Math.atan2(sy, sx) * 180) / Math.PI;
  if (angleDeg < 0) angleDeg += 360;

  let severity: DriftSeverity = "fault";
  if (magnitude < healthyMax) {
    severity = "healthy";
  } else if (magnitude <= mildMax) {
    severity = "mild";
  }

  // Add a 2% safety margin above observed resting offset, floored at 3% and capped at 35%
  const recommendedDeadzonePct = Math.min(35, Math.max(3, Math.ceil(magnitude * 100) + 2));

  return {
    x: roundTo(sx, 4),
    y: roundTo(sy, 4),
    magnitude: roundTo(magnitude, 4),
    angleDeg: roundTo(angleDeg, 1),
    severity,
    recommendedDeadzonePct,
  };
}

/**
 * Tracks a resting thumbstick over multiple frames to separate static spring
 * bias from noisy potentiometer jitter spikes.
 */
export class StickDriftMonitor {
  private readonly thresholds: DriftThresholds;
  private readonly xs: number[] = [];
  private readonly ys: number[] = [];
  private peakRadial = 0;
  private faultSamples = 0;

  constructor(thresholds: Partial<DriftThresholds> = {}) {
    this.thresholds = {
      healthyMax: thresholds.healthyMax ?? DEFAULT_DRIFT_THRESHOLDS.healthyMax,
      mildMax: thresholds.mildMax ?? DEFAULT_DRIFT_THRESHOLDS.mildMax,
    };
  }

  public addSample(x: number, y: number): StickDriftReading {
    const reading = classifyStickDrift(x, y, this.thresholds);
    this.xs.push(reading.x);
    this.ys.push(reading.y);
    if (reading.magnitude > this.peakRadial) {
      this.peakRadial = reading.magnitude;
    }
    if (reading.severity === "fault") {
      this.faultSamples += 1;
    }
    return reading;
  }

  public getSummary(): DriftSessionSummary {
    const n = this.xs.length;
    if (n === 0) {
      return {
        sampleCount: 0,
        meanX: 0,
        meanY: 0,
        meanRadialOffset: 0,
        peakRadialOffset: 0,
        jitterRms: 0,
        faultSamples: 0,
        severity: "healthy",
        recommendedDeadzonePct: 5,
      };
    }

    let sumX = 0;
    let sumY = 0;
    for (let i = 0; i < n; i++) {
      sumX += this.xs[i];
      sumY += this.ys[i];
    }
    const meanX = sumX / n;
    const meanY = sumY / n;
    const meanRadial = Math.hypot(meanX, meanY);

    let sqDistSum = 0;
    for (let i = 0; i < n; i++) {
      const dx = this.xs[i] - meanX;
      const dy = this.ys[i] - meanY;
      sqDistSum += dx * dx + dy * dy;
    }
    const jitterRms = Math.sqrt(sqDistSum / n);

    const dominant = Math.max(meanRadial, this.peakRadial);
    let severity: DriftSeverity = "fault";
    if (dominant < this.thresholds.healthyMax) {
      severity = "healthy";
    } else if (dominant <= this.thresholds.mildMax) {
      severity = "mild";
    }

    const recommendedDeadzonePct = Math.min(35, Math.max(3, Math.ceil(this.peakRadial * 100) + 2));

    return {
      sampleCount: n,
      meanX: roundTo(meanX, 4),
      meanY: roundTo(meanY, 4),
      meanRadialOffset: roundTo(meanRadial, 4),
      peakRadialOffset: roundTo(this.peakRadial, 4),
      jitterRms: roundTo(jitterRms, 4),
      faultSamples: this.faultSamples,
      severity,
      recommendedDeadzonePct,
    };
  }

  public reset(): void {
    this.xs.length = 0;
    this.ys.length = 0;
    this.peakRadial = 0;
    this.faultSamples = 0;
  }
}
