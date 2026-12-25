/**
 * 72-sector (5-degree wedge) polar boundary analyzer for 360-degree analog stick
 * circularity testing against the ideal unit circle (r = 1.0).
 */
export class CircularityAnalyzer {
    sectors;
    maxRadiusBySector;
    minActivationRadius;
    constructor(sectors = 72, minActivationRadius = 0.45) {
        this.sectors = Math.max(16, Math.floor(sectors));
        this.maxRadiusBySector = new Float64Array(this.sectors);
        this.minActivationRadius = Math.max(0.05, Math.min(0.9, minActivationRadius));
    }
    addSample(x, y) {
        if (!Number.isFinite(x) || !Number.isFinite(y))
            return;
        const r = Math.hypot(x, y);
        if (r < this.minActivationRadius)
            return;
        let angle = Math.atan2(y, x);
        if (angle < 0)
            angle += Math.PI * 2;
        const sector = Math.min(this.sectors - 1, Math.floor((angle / (Math.PI * 2)) * this.sectors));
        if (r > this.maxRadiusBySector[sector]) {
            this.maxRadiusBySector[sector] = r;
        }
    }
    getSectorRadii() {
        return new Float64Array(this.maxRadiusBySector);
    }
    computeResult() {
        let covered = 0;
        let absErrorSum = 0;
        let maxOvershoot = 0;
        let maxUndershoot = 0;
        // 4 quadrants: 0=[0..90° SE/screen-down-right], 1=[90..180° SW], 2=[180..270° NW], 3=[270..360° NE]
        const qNames = ["SE", "SW", "NW", "NE"];
        const qCovered = [0, 0, 0, 0];
        const qErrSum = [0, 0, 0, 0];
        for (let i = 0; i < this.sectors; i++) {
            const r = this.maxRadiusBySector[i];
            if (r <= 0)
                continue;
            covered += 1;
            const diff = r - 1.0;
            const absErr = Math.abs(diff);
            absErrorSum += absErr;
            if (diff > maxOvershoot)
                maxOvershoot = diff;
            if (diff < 0 && -diff > maxUndershoot)
                maxUndershoot = -diff;
            const qIdx = Math.min(3, Math.floor((i / this.sectors) * 4));
            qCovered[qIdx] += 1;
            qErrSum[qIdx] += absErr;
        }
        const quadrants = qNames.map((quadrant, idx) => ({
            quadrant,
            coveredSectors: qCovered[idx],
            avgErrorPct: qCovered[idx] > 0 ? Number(((qErrSum[idx] / qCovered[idx]) * 100).toFixed(2)) : 0,
        }));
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
                quadrants,
            };
        }
        const avgErrorPct = Number(((absErrorSum / covered) * 100).toFixed(2));
        let rating = "square-gated";
        if (avgErrorPct <= 5.0 && maxUndershoot <= 0.12) {
            rating = "excellent";
        }
        else if (avgErrorPct <= 11.0 && maxUndershoot <= 0.15) {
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
            quadrants,
        };
    }
    reset() {
        this.maxRadiusBySector.fill(0);
    }
}
