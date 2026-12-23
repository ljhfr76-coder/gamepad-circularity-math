# Gamepad Circularity, Stick Drift & VID:PID Reference Math

Zero-dependency TypeScript/JavaScript reference algorithms for 72-sector polar analog stick circularity error, deadzone drift grading, switch double-click bounce thresholds, and USB `VID:PID` controller auto-identification.

**Live Browser Diagnostics (Zero Install, Client-Side Only):** [RigTestLab Device Diagnostics Hub](https://rigtestlab.com/devices)

## Supported Hardware Benchmarks & Interactive Testers

- [PS5 DualSense Drift & Trigger Test](https://rigtestlab.com/controller-test/ps5-dualsense)
- [PS5 DualSense Edge Calibration](https://rigtestlab.com/controller-test/ps5-dualsense-edge)
- [Xbox Elite Series 2 Stick Drift Test](https://rigtestlab.com/controller-test/xbox-elite-series-2)
- [Nintendo Switch Pro Controller Test](https://rigtestlab.com/controller-test/switch-pro-controller)
- [Switch Joy-Con Drift Diagnostics](https://rigtestlab.com/controller-test/nintendo-joy-con)
- [8BitDo Ultimate 2C Hall Effect Check](https://rigtestlab.com/controller-test/8bitdo-ultimate-2c)
- [GuliKit KK3 Max Circularity Check](https://rigtestlab.com/controller-test/gulikit-kk3-max)
- [Logitech G Pro X Superlight 2 Test](https://rigtestlab.com/mouse-test/logitech-g-pro-x-superlight-2)
- [Logitech G502 Hero Double-Click Test](https://rigtestlab.com/mouse-test/logitech-g502-hero)
- [Razer Viper V3 Pro 8000Hz Polling Test](https://rigtestlab.com/mouse-test/razer-viper-v3-pro)
- [Razer DeathAdder V3 Pro Switch Check](https://rigtestlab.com/mouse-test/razer-deathadder-v3-pro)
- [Full 25-Model Device Diagnostics Directory](https://rigtestlab.com/devices)

## Key Metrics Covered

- **Circularity Error (%)**: 72-sector 5° angular bucket radial deviation against ideal unit circle ($r = 1.0$) with outer-axis overshoot detection.
- **Resting Stick Drift**: 5-second hands-off RMS radial jitter and recommended deadzone floor for ALPS RKJXV potentiometers vs Hall Effect / TMR sensors.
- **Shareable Verification Links**: Stateless Base64URL diagnostic snapshots with integrity checksums (no server database required).

## Core Utilities

- [Gamepad Tester](https://rigtestlab.com/gamepad-tester) | [Circularity Error Test](https://rigtestlab.com/controller-circularity-test) | [Mouse Double-Click Test](https://rigtestlab.com/mouse-double-click-test) | [Mouse Polling Rate Test](https://rigtestlab.com/mouse-polling-rate-test)
- Multilingual editions: [Deutsch](https://rigtestlab.com/de) · [Español](https://rigtestlab.com/es) · [Português](https://rigtestlab.com/pt)

## License

MIT

<!-- wave6-start -->
### Wave-6 Xbox, Keyboard Chatter & Full Japanese (`/ja`) Suite (RigTestLab)
- **[Xbox Series X|S & Elite 2 Controller Test](https://rigtestlab.com/xbox-controller-test)** — Live LT/RT Impulse Trigger symmetry oscilloscope, LB/RB microswitch `<65ms` chatter counter, stick drift/circularity & dual rumble.
- **[Mechanical Keyboard Chatter & Bounce Analyzer](https://rigtestlab.com/keyboard-chatter-test)** — Per-key 35ms/50ms/80ms double-typing detection with automatic `event.repeat` hold filtering & faulty switch leaderboard.
- **[Hardware Model Benchmarks Hub (25 Devices)](https://rigtestlab.com/devices)** — USB VID:PID auto-claimed benches for PS5 DualSense, Xbox Elite 2, Joy-Con, Superlight 2 & Viper V3 Pro.
- **[RigTestLab 日本語版 (Full Native Japanese · 27 Tools)](https://rigtestlab.com/ja)** — [Xboxコントローラーテスト](https://rigtestlab.com/ja/xbox-controller-test) · [キーボード チャタリングテスト](https://rigtestlab.com/ja/keyboard-chatter-test) · [Switch Joy-Con ドリフトテスト](https://rigtestlab.com/ja/joy-con-drift-test).
<!-- wave6-end -->
