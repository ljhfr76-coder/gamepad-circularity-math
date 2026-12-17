# gamepad-circularity-math

Zero-dependency TypeScript signal-processing primitives for browser-native gaming peripheral diagnostics:

- **72-Sector Analog Stick Circularity & Drift Analyzer** → **[Live Test at RigTestLab](https://rigtestlab.com/controller-circularity-test)**
- **60fps Gamepad Stick Drift & Button Telemetry** → **[RigTestLab Gamepad Tester](https://rigtestlab.com/gamepad-tester)**
- **8000Hz Mouse Polling Rate Ring Buffer** → **[RigTestLab Polling Rate Test](https://rigtestlab.com/mouse-polling-rate-test)**
- **Sub-80ms Switch Chatter (Double-Click) Detector** → **[RigTestLab Double-Click Test](https://rigtestlab.com/mouse-double-click-test)**
- **Multi-Touch Dead-Zone Grid & Bluetooth A/V Sync** → **[RigTestLab Full Lab](https://rigtestlab.com)**

## Engineering Highlights
- **Zero-allocation `Float64Array(16384)` ring buffer**: handles 4000Hz–8000Hz esports mouse telemetry without main-thread GC pauses or React frame drops.
- **72-sector unit circle fitting**: computes exact average circularity overshoot/undershoot percentage for potentiometer vs. Hall-effect joysticks.
- **Per-button microswitch bounce detection**: flags sub-80ms switch chatter across left, right, middle, and side buttons.

## Live Browser Bench
Run all 18 local-only browser hardware tests with zero downloads at [rigtestlab.com](https://rigtestlab.com).

## License
MIT
