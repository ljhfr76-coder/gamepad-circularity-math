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

<!-- wave3-rigtestlab-links -->
## Related Client-Side Hardware Diagnostic Instruments

All diagnostic tools run locally in your browser at [RigTestLab](https://rigtestlab.com) in **English**, **Deutsch (`/de`)**, and **Español (`/es`)** with zero telemetry uploads:

- **Spacebar Stabilizer Chatter & Debounce Test**: [Spacebar Counter](https://rigtestlab.com/spacebar-counter) ([DE](https://rigtestlab.com/de/spacebar-counter) · [ES](https://rigtestlab.com/es/spacebar-counter)) — blocks `event.repeat` holds, tracks hold time & shortest release-to-press gap, and flags `<35ms` stabilizer bounce.
- **165Hz Acoustic Speaker Water Eject**: [Speaker Water Eject](https://rigtestlab.com/speaker-water-eject) ([DE](https://rigtestlab.com/de/speaker-water-eject) · [ES](https://rigtestlab.com/es/speaker-water-eject)) — pure Web Audio API 165Hz pulse + 140–220Hz cavity sweep with soft-ramp safety envelope.
- **Mouse Real DPI Calibration & Aim Overshoot**: [Mouse DPI Analyzer](https://rigtestlab.com/mouse-dpi-analyzer) · [Aim Trainer Test](https://rigtestlab.com/aim-trainer-test)
- **Full Spanish Hardware Suite**: [RigTestLab en Español](https://rigtestlab.com/es) · [Test de Mando Online](https://rigtestlab.com/es/gamepad-tester)
- **PS5 DualSense & Edge Trigger Asymmetry + Stick Drift**: [PS5 DualSense Controller Test](https://rigtestlab.com/ps5-dualsense-controller-test) ([DE](https://rigtestlab.com/de/ps5-dualsense-controller-test) · [ES](https://rigtestlab.com/es/ps5-dualsense-controller-test) · [PT](https://rigtestlab.com/pt/ps5-dualsense-controller-test)) — L2/R2 analog travel asymmetry, resting drift, circularity & dual-motor haptic check.
- **Nintendo Switch Joy-Con 5s Drift & Snap-Back Overshoot**: [Joy-Con Drift Test](https://rigtestlab.com/joy-con-drift-test) ([DE](https://rigtestlab.com/de/joy-con-drift-test) · [ES](https://rigtestlab.com/es/joy-con-drift-test) · [PT](https://rigtestlab.com/pt/joy-con-drift-test)) — hands-off 5-second idle drift capture, snap-back recoil check, and SL/SR rail button tester.
- **Full Portuguese Hardware Suite (25 Tools)**: [RigTestLab em Português](https://rigtestlab.com/pt) · [Teste de Controle Online](https://rigtestlab.com/pt/gamepad-tester)
