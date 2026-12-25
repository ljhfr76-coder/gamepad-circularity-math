import type { GamepadModelProfile, IdentifiedGamepad } from "./types.js";
/**
 * Curated USB/Bluetooth VID:PID database for mainstream gaming controllers.
 * Useful for automatically loading sensor type and expected circularity baselines.
 */
export declare const GAMEPAD_PROFILES: readonly GamepadModelProfile[];
/**
 * Extracts normalized 4-hex-digit USB Vendor ID and Product ID from a browser Gamepad.id string.
 * Supports Chromium ("Vendor: 054c Product: 0ce6"), Firefox/Linux ("054c-0ce6-..."),
 * and generic "VID_054C&PID_0CE6" Windows HID strings.
 */
export declare function parseVidPid(gamepadId: string): {
    vid: string;
    pid: string;
} | null;
/**
 * Identifies a controller from its browser `Gamepad.id` string via USB VID:PID
 * lookup with a clean name-pattern fallback.
 */
export declare function identifyGamepad(gamepadId: string): IdentifiedGamepad;
