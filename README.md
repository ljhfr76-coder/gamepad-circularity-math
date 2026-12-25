# gamepad-circularity-math

Zero-dependency TypeScript/ESM library for W3C Gamepad API resting stick drift classification, 72-sector polar circularity error scoring, and USB `VID:PID` controller identification.

- **Interactive Sandbox**: https://ljhfr76-coder.github.io/gamepad-circularity-math/
- **Full Browser Diagnostics Bench**: [RigTestLab Circularity Tester](https://rigtestlab.com/controller-circularity-test) · [Gamepad Tester](https://rigtestlab.com/gamepad-tester) · [25-Model Device Profiles](https://rigtestlab.com/devices)

## Quick Start (ESM / jsDelivr)

```js
import { classifyStickDrift, CircularityAnalyzer, identifyGamepad } from "https://cdn.jsdelivr.net/gh/ljhfr76-coder/gamepad-circularity-math@v1.0.0/dist/index.js";

console.log(classifyStickDrift(0.08, -0.04));
console.log(identifyGamepad("Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 0ce6)"));
```

## Local Development & Tests

```bash
npm test
npm run demo
```

## Zero-Permission Chrome Extension (Sideload Release)

Download `rigtestlab-cws-v1.0.0.zip` from [GitHub Releases](https://github.com/ljhfr76-coder/gamepad-circularity-math/releases), extract locally, and load unpacked in `chrome://extensions`. Declares `"permissions": []`.

## License

MIT
