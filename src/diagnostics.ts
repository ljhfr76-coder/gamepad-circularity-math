/**
 * Pure, framework-free diagnostic engines for RigTestLab.
 * Designed for zero-GC high-frequency sampling (up to 8000Hz+) and deterministic unit testing.
 */

export const DOUBLE_CLICK_FAULT_THRESHOLD_MS = 80;
export const KEYBOARD_CHATTER_THRESHOLD_MS = 45;

export interface PollingStats {
  currentHz: number;
  peakHz: number;
  avgHz: number;
  sampleCount: number;
  avgIntervalMs: number;
  minIntervalMs: number;
  jitterMs: number;
}

/**
 * Lock-free Float64Array ring buffer for 125Hz–8000Hz+ mouse polling measurement.
 * Event handlers only call `push(ts)` (O(1), zero allocations, zero React state updates).
 * A 100ms-throttled requestAnimationFrame loop calls `computeStats(now)` to refresh UI/Canvas.
 */
export class PollingRingBuffer {
  private readonly buffer: Float64Array;
  private readonly capacity: number;
  private writeIndex = 0;
  private count = 0;
  private peakHz = 0;

  constructor(capacity = 16384) {
    this.capacity = Math.max(64, capacity);
    this.buffer = new Float64Array(this.capacity);
  }

  public push(timestampMs: number): void {
    if (!Number.isFinite(timestampMs) || timestampMs < 0) return;
    this.buffer[this.writeIndex] = timestampMs;
    this.writeIndex = (this.writeIndex + 1) % this.capacity;
    if (this.count < this.capacity) {
      this.count += 1;
    }
  }

  public reset(): void {
    this.writeIndex = 0;
    this.count = 0;
    this.peakHz = 0;
  }

  public size(): number {
    return this.count;
  }

  public computeStats(nowMs: number, windowMs = 1000): PollingStats {
    if (this.count < 2) {
      return {
        currentHz: 0,
        peakHz: this.peakHz,
        avgHz: 0,
        sampleCount: this.count,
        avgIntervalMs: 0,
        minIntervalMs: 0,
        jitterMs: 0,
      };
    }

    const cutoff = nowMs - windowMs;
    const recentCutoff = nowMs - Math.min(250, windowMs);
    const startIdx =
      this.count === this.capacity ? this.writeIndex : 0;

    let windowSamples = 0;
    let windowFirstTs = -1;
    let windowLastTs = -1;

    let recentSamples = 0;
    let recentFirstTs = -1;
    let recentLastTs = -1;

    let prevTs = -1;
    let intervalCount = 0;
    let intervalSum = 0;
    let intervalSqSum = 0;
    let minInterval = Number.POSITIVE_INFINITY;

    for (let i = 0; i < this.count; i++) {
      const ts = this.buffer[(startIdx + i) % this.capacity];
      if (ts < cutoff) continue;

      if (windowFirstTs < 0) windowFirstTs = ts;
      windowLastTs = ts;
      windowSamples += 1;

      if (ts >= recentCutoff) {
        if (recentFirstTs < 0) recentFirstTs = ts;
        recentLastTs = ts;
        recentSamples += 1;
      }

      if (prevTs >= 0) {
        const dt = ts - prevTs;
        // Ignore non-positive coalesced duplicates and long pauses (>100ms idle)
        if (dt > 0.02 && dt <= 100) {
          intervalCount += 1;
          intervalSum += dt;
          intervalSqSum += dt * dt;
          if (dt < minInterval) minInterval = dt;
        }
      }
      prevTs = ts;
    }

    const avgIntervalMs =
      intervalCount > 0 ? intervalSum / intervalCount : 0;

    let currentHz = 0;
    if (recentSamples >= 3 && recentLastTs > recentFirstTs) {
      const recentSpanSec = (recentLastTs - recentFirstTs) / 1000;
      if (recentSpanSec > 0.005) {
        currentHz = Math.round((recentSamples - 1) / recentSpanSec);
      }
    } else if (avgIntervalMs > 0) {
      currentHz = Math.round(1000 / avgIntervalMs);
    }

    let avgHz = 0;
    if (windowSamples >= 3 && windowLastTs > windowFirstTs) {
      const spanSec = (windowLastTs - windowFirstTs) / 1000;
      if (spanSec > 0.01) {
        avgHz = Math.round((windowSamples - 1) / spanSec);
      }
    }

    if (currentHz > this.peakHz) {
      this.peakHz = currentHz;
    }

    let jitterMs = 0;
    if (intervalCount >= 2) {
      const variance = Math.max(
        0,
        intervalSqSum / intervalCount - avgIntervalMs * avgIntervalMs
      );
      jitterMs = Math.sqrt(variance);
    }

    return {
      currentHz,
      peakHz: this.peakHz,
      avgHz,
      sampleCount: windowSamples,
      avgIntervalMs: Number(avgIntervalMs.toFixed(3)),
      minIntervalMs: Number.isFinite(minInterval)
        ? Number(minInterval.toFixed(3))
        : 0,
      jitterMs: Number(jitterMs.toFixed(3)),
    };
  }
}

export interface ClickButtonStats {
  button: number;
  totalClicks: number;
  faultClicks: number;
  lastTimestampMs: number | null;
  lastIntervalMs: number | null;
  minIntervalMs: number | null;
  faultRatePct: number;
}

export interface ClickSampleResult {
  button: number;
  timestampMs: number;
  intervalMs: number | null;
  isDoubleClickFault: boolean;
  stats: ClickButtonStats;
}

export class DoubleClickAnalyzer {
  private readonly thresholdMs: number;
  private readonly map = new Map<number, ClickButtonStats>();

  constructor(thresholdMs = DOUBLE_CLICK_FAULT_THRESHOLD_MS) {
    this.thresholdMs = thresholdMs;
  }

  public recordClick(button: number, timestampMs: number): ClickSampleResult {
    const existing = this.map.get(button) ?? {
      button,
      totalClicks: 0,
      faultClicks: 0,
      lastTimestampMs: null,
      lastIntervalMs: null,
      minIntervalMs: null,
      faultRatePct: 0,
    };

    const intervalMs =
      existing.lastTimestampMs !== null
        ? Number((timestampMs - existing.lastTimestampMs).toFixed(2))
        : null;

    const isDoubleClickFault =
      intervalMs !== null && intervalMs >= 0 && intervalMs < this.thresholdMs;

    const totalClicks = existing.totalClicks + 1;
    const faultClicks = existing.faultClicks + (isDoubleClickFault ? 1 : 0);
    const minIntervalMs =
      intervalMs !== null && intervalMs >= 0
        ? existing.minIntervalMs === null
          ? intervalMs
          : Math.min(existing.minIntervalMs, intervalMs)
        : existing.minIntervalMs;

    const updated: ClickButtonStats = {
      button,
      totalClicks,
      faultClicks,
      lastTimestampMs: timestampMs,
      lastIntervalMs: intervalMs,
      minIntervalMs,
      faultRatePct:
        totalClicks > 1
          ? Number(((faultClicks / (totalClicks - 1)) * 100).toFixed(2))
          : 0,
    };

    this.map.set(button, updated);
    return {
      button,
      timestampMs,
      intervalMs,
      isDoubleClickFault,
      stats: updated,
    };
  }

  public getStats(button: number): ClickButtonStats {
    return (
      this.map.get(button) ?? {
        button,
        totalClicks: 0,
        faultClicks: 0,
        lastTimestampMs: null,
        lastIntervalMs: null,
        minIntervalMs: null,
        faultRatePct: 0,
      }
    );
  }

  public getAllStats(): ClickButtonStats[] {
    return Array.from(this.map.values()).sort((a, b) => a.button - b.button);
  }

  public reset(): void {
    this.map.clear();
  }
}

export type DriftSeverity = "healthy" | "mild" | "fault";

export function classifyStickDrift(x: number, y: number): {
  magnitude: number;
  severity: DriftSeverity;
} {
  const magnitude = Math.hypot(x, y);
  if (magnitude < 0.05) {
    return { magnitude: Number(magnitude.toFixed(4)), severity: "healthy" };
  }
  if (magnitude <= 0.12) {
    return { magnitude: Number(magnitude.toFixed(4)), severity: "mild" };
  }
  return { magnitude: Number(magnitude.toFixed(4)), severity: "fault" };
}

export interface CircularityResult {
  avgErrorPct: number;
  maxOvershootPct: number;
  maxUndershootPct: number;
  coveragePct: number;
  coveredSectors: number;
  totalSectors: number;
  rating: "excellent" | "good" | "square-gated" | "insufficient";
}

/**
 * Industry-standard 360° gamepad circularity analyzer.
 * Tracks the outer radial boundary across 72 angular sectors (5° each)
 * and computes mean absolute deviation from the unit circle (r = 1.0).
 */
export class CircularityAnalyzer {
  private readonly sectors: number;
  private readonly maxRadiusBySector: Float64Array;
  private readonly minActivationRadius: number;

  constructor(sectors = 72, minActivationRadius = 0.45) {
    this.sectors = Math.max(16, sectors);
    this.maxRadiusBySector = new Float64Array(this.sectors);
    this.minActivationRadius = minActivationRadius;
  }

  public addSample(x: number, y: number): void {
    const r = Math.hypot(x, y);
    if (!Number.isFinite(r) || r < this.minActivationRadius) return;
    let angle = Math.atan2(y, x);
    if (angle < 0) angle += Math.PI * 2;
    const sector = Math.min(
      this.sectors - 1,
      Math.floor((angle / (Math.PI * 2)) * this.sectors)
    );
    if (r > this.maxRadiusBySector[sector]) {
      this.maxRadiusBySector[sector] = r;
    }
  }

  public getSectorRadii(): Float64Array {
    return this.maxRadiusBySector;
  }

  public computeResult(): CircularityResult {
    let covered = 0;
    let absErrorSum = 0;
    let maxOvershoot = 0;
    let maxUndershoot = 0;

    for (let i = 0; i < this.sectors; i++) {
      const r = this.maxRadiusBySector[i];
      if (r <= 0) continue;
      covered += 1;
      const diff = r - 1.0;
      absErrorSum += Math.abs(diff);
      if (diff > maxOvershoot) maxOvershoot = diff;
      if (diff < 0 && -diff > maxUndershoot) maxUndershoot = -diff;
    }

    const coveragePct = Number(((covered / this.sectors) * 100).toFixed(1));
    if (covered < Math.floor(this.sectors * 0.25)) {
      return {
        avgErrorPct: 0,
        maxOvershootPct: Number((maxOvershoot * 100).toFixed(2)),
        maxUndershootPct: Number((maxUndershoot * 100).toFixed(2)),
        coveragePct,
        coveredSectors: covered,
        totalSectors: this.sectors,
        rating: "insufficient",
      };
    }

    const avgErrorPct = Number(((absErrorSum / covered) * 100).toFixed(2));
    let rating: CircularityResult["rating"] = "square-gated";
    if (avgErrorPct <= 5.0) {
      rating = "excellent";
    } else if (avgErrorPct <= 11.0) {
      rating = "good";
    }

    return {
      avgErrorPct,
      maxOvershootPct: Number((maxOvershoot * 100).toFixed(2)),
      maxUndershootPct: Number((maxUndershoot * 100).toFixed(2)),
      coveragePct,
      coveredSectors: covered,
      totalSectors: this.sectors,
      rating,
    };
  }

  public reset(): void {
    this.maxRadiusBySector.fill(0);
  }
}

export interface ScrollEventResult {
  direction: "up" | "down";
  isReversalFault: boolean;
  upTicks: number;
  downTicks: number;
  reversalCount: number;
  totalTicks: number;
}

/**
 * Detects rotary mouse wheel encoder bounce / unintended opposite-direction jumps.
 * A fault is flagged when the user is scrolling steadily in one direction (>= 2 recent ticks)
 * and a sudden opposite tick arrives within the reversal window (default 350ms).
 */
export class ScrollEncoderAnalyzer {
  private readonly reversalWindowMs: number;
  private upTicks = 0;
  private downTicks = 0;
  private reversalCount = 0;
  private streakDirection: "up" | "down" | null = null;
  private streakCount = 0;
  private lastTickTs = -1;

  constructor(reversalWindowMs = 350) {
    this.reversalWindowMs = reversalWindowMs;
  }

  public recordWheel(deltaY: number, timestampMs: number): ScrollEventResult {
    const direction: "up" | "down" = deltaY < 0 ? "up" : "down";
    if (direction === "up") {
      this.upTicks += 1;
    } else {
      this.downTicks += 1;
    }

    let isReversalFault = false;
    const dt = this.lastTickTs >= 0 ? timestampMs - this.lastTickTs : Number.POSITIVE_INFINITY;

    if (
      this.streakDirection !== null &&
      this.streakDirection !== direction &&
      this.streakCount >= 2 &&
      dt >= 0 &&
      dt <= this.reversalWindowMs
    ) {
      isReversalFault = true;
      this.reversalCount += 1;
      // Do not immediately reset the dominant direction on a single encoder bounce spike
    } else if (this.streakDirection === direction && dt <= 600) {
      this.streakCount += 1;
    } else {
      this.streakDirection = direction;
      this.streakCount = 1;
    }

    this.lastTickTs = timestampMs;
    return {
      direction,
      isReversalFault,
      upTicks: this.upTicks,
      downTicks: this.downTicks,
      reversalCount: this.reversalCount,
      totalTicks: this.upTicks + this.downTicks,
    };
  }

  public reset(): void {
    this.upTicks = 0;
    this.downTicks = 0;
    this.reversalCount = 0;
    this.streakDirection = null;
    this.streakCount = 0;
    this.lastTickTs = -1;
  }
}

export interface RefreshRateStats {
  measuredHz: number;
  snappedHz: number;
  avgFrameMs: number;
  jitterMs: number;
  droppedFrames: number;
  sampleFrames: number;
}

const STANDARD_REFRESH_RATES = [60, 75, 90, 100, 120, 144, 165, 180, 240, 280, 360];

export function analyzeFrameTimestamps(timestampsMs: number[]): RefreshRateStats {
  if (timestampsMs.length < 3) {
    return {
      measuredHz: 0,
      snappedHz: 0,
      avgFrameMs: 0,
      jitterMs: 0,
      droppedFrames: 0,
      sampleFrames: timestampsMs.length,
    };
  }

  const deltas: number[] = [];
  for (let i = 1; i < timestampsMs.length; i++) {
    const dt = timestampsMs[i] - timestampsMs[i - 1];
    if (dt > 1 && dt < 200) {
      deltas.push(dt);
    }
  }

  if (deltas.length < 2) {
    return {
      measuredHz: 0,
      snappedHz: 0,
      avgFrameMs: 0,
      jitterMs: 0,
      droppedFrames: 0,
      sampleFrames: timestampsMs.length,
    };
  }

  const sorted = [...deltas].sort((a, b) => a - b);
  const medianMs = sorted[Math.floor(sorted.length / 2)];
  const avgFrameMs = deltas.reduce((acc, v) => acc + v, 0) / deltas.length;
  const variance =
    deltas.reduce((acc, v) => acc + (v - avgFrameMs) * (v - avgFrameMs), 0) /
    deltas.length;
  const jitterMs = Math.sqrt(variance);
  const measuredHz = 1000 / medianMs;

  let droppedFrames = 0;
  for (const dt of deltas) {
    if (dt > medianMs * 1.65) {
      droppedFrames += Math.max(1, Math.round(dt / medianMs) - 1);
    }
  }

  let snappedHz = Math.round(measuredHz);
  for (const std of STANDARD_REFRESH_RATES) {
    if (Math.abs(measuredHz - std) <= std * 0.04) {
      snappedHz = std;
      break;
    }
  }

  return {
    measuredHz: Number(measuredHz.toFixed(1)),
    snappedHz,
    avgFrameMs: Number(avgFrameMs.toFixed(2)),
    jitterMs: Number(jitterMs.toFixed(2)),
    droppedFrames,
    sampleFrames: deltas.length,
  };
}

export function computeAudioDb(samples: Float32Array): {
  rms: number;
  peak: number;
  dbfs: number;
  clipping: boolean;
} {
  if (samples.length === 0) {
    return { rms: 0, peak: 0, dbfs: -90, clipping: false };
  }
  let sumSq = 0;
  let peak = 0;
  for (let i = 0; i < samples.length; i++) {
    const v = Math.abs(samples[i]);
    sumSq += v * v;
    if (v > peak) peak = v;
  }
  const rms = Math.sqrt(sumSq / samples.length);
  const dbfs = rms > 0.0000316 ? Math.max(-90, 20 * Math.log10(rms)) : -90;
  return {
    rms: Number(rms.toFixed(4)),
    peak: Number(peak.toFixed(4)),
    dbfs: Number(dbfs.toFixed(1)),
    clipping: peak >= 0.98,
  };
}

export interface TouchGridSummary {
  cols: number;
  rows: number;
  totalCells: number;
  visitedCells: number;
  coveragePct: number;
  edgeTotalCells: number;
  edgeVisitedCells: number;
  edgeCoveragePct: number;
  activePointers: number;
  maxTouchPoints: number;
  ghostTouchEvents: number;
}

/**
 * Tracks multi-touch pointer concurrency, grid & bezel-edge coverage,
 * and idle ghost-touch anomalies for smartphones, tablets, and handhelds.
 */
export class TouchGridAnalyzer {
  public readonly cols: number;
  public readonly rows: number;
  private readonly visited: Uint8Array;
  private readonly activeIds = new Set<number>();
  private maxTouchPoints = 0;
  private ghostTouchEvents = 0;
  private ghostWatchActive = false;

  constructor(cols = 12, rows = 8) {
    this.cols = Math.max(4, Math.floor(cols));
    this.rows = Math.max(4, Math.floor(rows));
    this.visited = new Uint8Array(this.cols * this.rows);
  }

  public setGhostWatch(active: boolean): void {
    this.ghostWatchActive = active;
  }

  public isGhostWatchActive(): boolean {
    return this.ghostWatchActive;
  }

  public pointerDown(pointerId: number, normX: number, normY: number): { isGhost: boolean } {
    this.activeIds.add(pointerId);
    if (this.activeIds.size > this.maxTouchPoints) {
      this.maxTouchPoints = this.activeIds.size;
    }
    this.markNormalizedPoint(normX, normY);
    if (this.ghostWatchActive) {
      this.ghostTouchEvents += 1;
      return { isGhost: true };
    }
    return { isGhost: false };
  }

  public pointerMove(pointerId: number, normX: number, normY: number): void {
    if (!this.activeIds.has(pointerId)) {
      this.activeIds.add(pointerId);
      if (this.activeIds.size > this.maxTouchPoints) {
        this.maxTouchPoints = this.activeIds.size;
      }
    }
    this.markNormalizedPoint(normX, normY);
  }

  public pointerUp(pointerId: number): void {
    this.activeIds.delete(pointerId);
  }

  public markNormalizedPoint(normX: number, normY: number): number {
    const cx = Math.min(this.cols - 1, Math.max(0, Math.floor(normX * this.cols)));
    const cy = Math.min(this.rows - 1, Math.max(0, Math.floor(normY * this.rows)));
    const idx = cy * this.cols + cx;
    this.visited[idx] = 1;
    return idx;
  }

  public isCellVisited(col: number, row: number): boolean {
    if (col < 0 || col >= this.cols || row < 0 || row >= this.rows) return false;
    return this.visited[row * this.cols + col] === 1;
  }

  public isEdgeCell(col: number, row: number): boolean {
    return col === 0 || row === 0 || col === this.cols - 1 || row === this.rows - 1;
  }

  public getSummary(): TouchGridSummary {
    const totalCells = this.cols * this.rows;
    let visitedCells = 0;
    let edgeTotalCells = 0;
    let edgeVisitedCells = 0;

    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        const hit = this.visited[r * this.cols + c] === 1;
        if (hit) visitedCells += 1;
        if (this.isEdgeCell(c, r)) {
          edgeTotalCells += 1;
          if (hit) edgeVisitedCells += 1;
        }
      }
    }

    return {
      cols: this.cols,
      rows: this.rows,
      totalCells,
      visitedCells,
      coveragePct: Number(((visitedCells / totalCells) * 100).toFixed(1)),
      edgeTotalCells,
      edgeVisitedCells,
      edgeCoveragePct:
        edgeTotalCells > 0
          ? Number(((edgeVisitedCells / edgeTotalCells) * 100).toFixed(1))
          : 0,
      activePointers: this.activeIds.size,
      maxTouchPoints: this.maxTouchPoints,
      ghostTouchEvents: this.ghostTouchEvents,
    };
  }

  public reset(): void {
    this.visited.fill(0);
    this.activeIds.clear();
    this.maxTouchPoints = 0;
    this.ghostTouchEvents = 0;
    this.ghostWatchActive = false;
  }
}

export type AudioSyncTier = "wired-esports" | "low-latency" | "standard-bt" | "high-delay";

export interface AudioSyncClassification {
  offsetMs: number;
  absMs: number;
  tier: AudioSyncTier;
  direction: "aligned" | "audio-delayed" | "video-delayed";
}

/**
 * Classifies calibrated A/V sync offset (ms).
 * Positive offsetMs means Bluetooth / audio pipeline trails behind visual output.
 * Negative offsetMs means display / capture video pipeline trails behind audio.
 */
export function classifyAudioSyncLatency(offsetMs: number): AudioSyncClassification {
  const clamped = Math.max(-300, Math.min(300, Math.round(offsetMs)));
  const absMs = Math.abs(clamped);

  let tier: AudioSyncTier = "high-delay";
  if (absMs <= 40) {
    tier = "wired-esports";
  } else if (absMs <= 100) {
    tier = "low-latency";
  } else if (absMs <= 200) {
    tier = "standard-bt";
  }

  const direction: AudioSyncClassification["direction"] =
    clamped === 0 ? "aligned" : clamped > 0 ? "audio-delayed" : "video-delayed";

  return { offsetMs: clamped, absMs, tier, direction };
}

/**
 * Computes normalized [-0.5, +0.5) sweep phase around the 0 ms center impact line
 * given an AudioContext master clock time, beat period, and user calibration offset.
 * When `elapsedSec` equals `k * periodSec + offsetMs / 1000`, phase is 0 (exact flash).
 */
export function computeAvSyncPhase(
  elapsedSec: number,
  periodSec: number,
  offsetMs: number
): { signedPhase: number; deltaMs: number; isImpactFlash: boolean } {
  const safePeriod = Math.max(0.25, periodSec);
  const shifted = elapsedSec - offsetMs / 1000;
  let mod = shifted % safePeriod;
  if (mod < 0) mod += safePeriod;
  const rawPhase = mod / safePeriod; // [0, 1)
  const signedPhase = rawPhase > 0.5 ? rawPhase - 1 : rawPhase; // [-0.5, 0.5]
  const deltaMs = Number((signedPhase * safePeriod * 1000).toFixed(1));
  const isImpactFlash = Math.abs(deltaMs) <= 28;
  return { signedPhase, deltaMs, isImpactFlash };
}

export interface DiagnosticReportInput {
  toolName: string;
  locale: "en" | "de" | string;
  canonicalUrl: string;
  environmentSummary: string;
  timestampIso: string;
  liveMetrics?: Record<string, string | number>;
  benchmarks: { term: string; value: string }[];
}

/**
 * Formats a clean, plain-text structured hardware diagnostic summary
 * ready to paste directly into Reddit troubleshooting threads or RMA support tickets.
 */
export function buildDiagnosticReportText(input: DiagnosticReportInput): string {
  const isDe = input.locale === "de";
  const lines: string[] = [
    `[${isDe ? "RigTestLab Diagnosebericht" : "RigTestLab Diagnostic Report"}]`,
    `${isDe ? "Instrument" : "Instrument"}: ${input.toolName}`,
    `${isDe ? "Zeitstempel (UTC)" : "Timestamp (UTC)"}: ${input.timestampIso}`,
    `${isDe ? "Umgebung" : "Environment"}: ${input.environmentSummary}`,
  ];

  const liveEntries = Object.entries(input.liveMetrics ?? {}).filter(
    ([, val]) => val !== undefined && val !== null && String(val).trim() !== ""
  );

  if (liveEntries.length > 0) {
    lines.push(isDe ? "--- Gemessene Live-Werte ---" : "--- Measured Live Metrics ---");
    for (const [k, v] of liveEntries) {
      lines.push(`• ${k}: ${v}`);
    }
  }

  if (input.benchmarks.length > 0) {
    lines.push(isDe ? "--- Referenz-Grenzwerte ---" : "--- Reference Benchmarks ---");
    for (const item of input.benchmarks.slice(0, 3)) {
      lines.push(`• ${item.term}: ${item.value}`);
    }
  }

  lines.push(
    isDe
      ? `Lokal im Browser getestet auf ${input.canonicalUrl}`
      : `Tested locally at ${input.canonicalUrl}`
  );

  return lines.join("\n");
}

