#!/usr/bin/env node
import { CircularityAnalyzer, StickDriftMonitor, identifyGamepad } from "./index.js";
function runDemo() {
    console.log("@rigtestlab/gamepad-drift CLI Demo\n");
    // 1. VID:PID recognition samples
    const sampleIds = [
        "DualSense Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 0ce6)",
        "045e-0b12-Microsoft X-Box Series X pad",
        "GameSir-G7 SE (STANDARD GAMEPAD Vendor: 3537 Product: 1010)",
    ];
    console.log("1) USB VID:PID Controller Identification:");
    for (const id of sampleIds) {
        const info = identifyGamepad(id);
        const sensor = info.profile ? `${info.profile.sensorType} sensor` : "unknown sensor";
        console.log(`   - [${info.vid}:${info.pid}] ${info.displayName} (${sensor})`);
    }
    // 2. Resting Stick Drift Simulation
    console.log("\n2) Resting Stick Drift Assessment:");
    const monitor = new StickDriftMonitor();
    const restingSamples = [
        [0.095, -0.042],
        [0.104, -0.039],
        [0.132, -0.048],
        [0.118, -0.044],
    ];
    for (const [x, y] of restingSamples) {
        monitor.addSample(x, y);
    }
    const driftSummary = monitor.getSummary();
    console.log(`   - Samples: ${driftSummary.sampleCount} | Mean Offset: ${driftSummary.meanRadialOffset} | Peak: ${driftSummary.peakRadialOffset} | Severity: ${driftSummary.severity.toUpperCase()} | Suggested Deadzone: ${driftSummary.recommendedDeadzonePct}%`);
    // 3. 360-Degree Circularity Comparison (Calibrated Hall vs Square-Gated Raw)
    console.log("\n3) 72-Sector 360° Circularity Comparison:");
    const hall = new CircularityAnalyzer(72);
    const rawSquare = new CircularityAnalyzer(72);
    for (let deg = 0; deg < 360; deg += 2) {
        const rad = (deg * Math.PI) / 180;
        const cx = Math.cos(rad);
        const cy = Math.sin(rad);
        hall.addSample(cx * 1.02, cy * 1.02);
        // Clamp radial projection onto [-1, 1] square boundary (raw potentiometer)
        const maxAxis = Math.max(Math.abs(cx), Math.abs(cy));
        rawSquare.addSample(cx / maxAxis, cy / maxAxis);
    }
    const hallRes = hall.computeResult();
    const sqRes = rawSquare.computeResult();
    console.log(`   - Calibrated Hall Stick: Avg Error ${hallRes.avgErrorPct}% | Max Overshoot +${hallRes.maxOvershootPct}% | Rating: ${hallRes.rating}`);
    console.log(`   - Raw Square-Gated Stick: Avg Error ${sqRes.avgErrorPct}% | Max Overshoot +${sqRes.maxOvershootPct}% | Rating: ${sqRes.rating}`);
    console.log("\nLive browser oscilloscope & PNG evidence card: https://rigtestlab.com/controller-circularity-test");
}
runDemo();
