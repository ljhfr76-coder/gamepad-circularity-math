import test from "node:test";
import assert from "node:assert/strict";
import {
  CircularityAnalyzer,
  StickDriftMonitor,
  classifyStickDrift,
  identifyGamepad,
  parseVidPid,
} from "../dist/index.js";

test("classifyStickDrift separates healthy, mild, and fault resting offsets", () => {
  const healthy = classifyStickDrift(0.015, -0.02);
  assert.equal(healthy.severity, "healthy");
  assert.ok(healthy.magnitude < 0.05);

  const mild = classifyStickDrift(0.08, 0.04);
  assert.equal(mild.severity, "mild");
  assert.ok(mild.magnitude >= 0.05 && mild.magnitude <= 0.12);

  const fault = classifyStickDrift(-0.18, 0.05);
  assert.equal(fault.severity, "fault");
  assert.ok(fault.recommendedDeadzonePct >= 20);
});

test("StickDriftMonitor tracks mean bias, peak spikes, and RMS jitter", () => {
  const monitor = new StickDriftMonitor();
  monitor.addSample(0.02, 0.01);
  monitor.addSample(0.025, 0.015);
  monitor.addSample(0.14, 0.02);

  const summary = monitor.getSummary();
  assert.equal(summary.sampleCount, 3);
  assert.equal(summary.faultSamples, 1);
  assert.equal(summary.severity, "fault");
  assert.ok(summary.peakRadialOffset > 0.14);
  assert.ok(summary.jitterRms > 0);
});

test("CircularityAnalyzer scores unit circle at 0% error and flags raw square gate", () => {
  const ideal = new CircularityAnalyzer(72);
  const square = new CircularityAnalyzer(72);

  for (let deg = 0; deg < 360; deg += 1) {
    const rad = (deg * Math.PI) / 180;
    const x = Math.cos(rad);
    const y = Math.sin(rad);
    ideal.addSample(x, y);

    const m = Math.max(Math.abs(x), Math.abs(y));
    square.addSample(x / m, y / m);
  }

  const idealRes = ideal.computeResult();
  assert.equal(idealRes.coveragePct, 100);
  assert.equal(idealRes.avgErrorPct, 0);
  assert.equal(idealRes.rating, "excellent");
  assert.equal(idealRes.quadrants.length, 4);

  const sqRes = square.computeResult();
  assert.equal(sqRes.coveragePct, 100);
  assert.ok(sqRes.avgErrorPct > 11, `Expected square-gated avgErrorPct > 11, got ${sqRes.avgErrorPct}`);
  assert.ok(sqRes.maxOvershootPct > 40);
  assert.equal(sqRes.rating, "square-gated");
});

test("CircularityAnalyzer returns insufficient when sector coverage is under 25%", () => {
  const partial = new CircularityAnalyzer(72);
  for (let deg = 0; deg < 30; deg += 2) {
    const rad = (deg * Math.PI) / 180;
    partial.addSample(Math.cos(rad), Math.sin(rad));
  }
  const res = partial.computeResult();
  assert.equal(res.rating, "insufficient");
  assert.ok(res.coveragePct < 25);
});

test("parseVidPid and identifyGamepad recognize Chrome, Firefox, Windows HID, and name fallback strings", () => {
  const ps5 = identifyGamepad("DualSense Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 0ce6)");
  assert.equal(ps5.matched, true);
  assert.equal(ps5.matchMethod, "vid-pid");
  assert.equal(ps5.vid, "054c");
  assert.equal(ps5.pid, "0ce6");
  assert.equal(ps5.profile?.platform, "playstation");

  const xboxFf = identifyGamepad("045e-0b12-Microsoft X-Box Series X pad");
  assert.equal(xboxFf.matched, true);
  assert.equal(xboxFf.profile?.vendor, "Microsoft");

  const winHid = parseVidPid("HID\\VID_3537&PID_1010&IG_00");
  assert.deepEqual(winHid, { vid: "3537", pid: "1010" });

  const hall = identifyGamepad("HID\\VID_3537&PID_1010&IG_00");
  assert.equal(hall.profile?.sensorType, "hall-effect");

  const fallback = identifyGamepad("Nintendo Switch Pro Controller Wireless");
  assert.equal(fallback.matched, true);
  assert.equal(fallback.matchMethod, "name-pattern");
  assert.equal(fallback.profile?.platform, "nintendo");
});
