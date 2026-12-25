/**
 * Curated USB/Bluetooth VID:PID database for mainstream gaming controllers.
 * Useful for automatically loading sensor type and expected circularity baselines.
 */
export const GAMEPAD_PROFILES = [
    {
        vid: "054c",
        pid: "0ce6",
        vendor: "Sony",
        model: "PlayStation 5 DualSense",
        platform: "playstation",
        sensorType: "potentiometer",
        typicalCircularityPct: [6.0, 10.5],
        defaultDriftLimit: 0.05,
    },
    {
        vid: "054c",
        pid: "0df2",
        vendor: "Sony",
        model: "PlayStation 5 DualSense Edge",
        platform: "playstation",
        sensorType: "potentiometer",
        typicalCircularityPct: [5.5, 9.5],
        defaultDriftLimit: 0.05,
    },
    {
        vid: "054c",
        pid: "09cc",
        vendor: "Sony",
        model: "PlayStation 4 DualShock 4 v2",
        platform: "playstation",
        sensorType: "potentiometer",
        typicalCircularityPct: [6.5, 11.0],
        defaultDriftLimit: 0.06,
    },
    {
        vid: "054c",
        pid: "05c4",
        vendor: "Sony",
        model: "PlayStation 4 DualShock 4 v1",
        platform: "playstation",
        sensorType: "potentiometer",
        typicalCircularityPct: [7.0, 11.5],
        defaultDriftLimit: 0.06,
    },
    {
        vid: "045e",
        pid: "0b12",
        vendor: "Microsoft",
        model: "Xbox Series X|S Controller (USB)",
        platform: "xbox",
        sensorType: "potentiometer",
        typicalCircularityPct: [6.5, 10.5],
        defaultDriftLimit: 0.05,
    },
    {
        vid: "045e",
        pid: "0b13",
        vendor: "Microsoft",
        model: "Xbox Series X|S Controller (Bluetooth)",
        platform: "xbox",
        sensorType: "potentiometer",
        typicalCircularityPct: [6.5, 10.5],
        defaultDriftLimit: 0.05,
    },
    {
        vid: "045e",
        pid: "0b00",
        vendor: "Microsoft",
        model: "Xbox Elite Wireless Controller Series 2 (USB)",
        platform: "xbox",
        sensorType: "potentiometer",
        typicalCircularityPct: [5.5, 9.5],
        defaultDriftLimit: 0.05,
    },
    {
        vid: "045e",
        pid: "0b05",
        vendor: "Microsoft",
        model: "Xbox Elite Wireless Controller Series 2 (Bluetooth)",
        platform: "xbox",
        sensorType: "potentiometer",
        typicalCircularityPct: [5.5, 9.5],
        defaultDriftLimit: 0.05,
    },
    {
        vid: "045e",
        pid: "02ea",
        vendor: "Microsoft",
        model: "Xbox One S Controller",
        platform: "xbox",
        sensorType: "potentiometer",
        typicalCircularityPct: [7.0, 11.0],
        defaultDriftLimit: 0.06,
    },
    {
        vid: "045e",
        pid: "02fd",
        vendor: "Microsoft",
        model: "Xbox One S Controller (Bluetooth)",
        platform: "xbox",
        sensorType: "potentiometer",
        typicalCircularityPct: [7.0, 11.0],
        defaultDriftLimit: 0.06,
    },
    {
        vid: "057e",
        pid: "2009",
        vendor: "Nintendo",
        model: "Nintendo Switch Pro Controller",
        platform: "nintendo",
        sensorType: "potentiometer",
        typicalCircularityPct: [6.0, 10.5],
        defaultDriftLimit: 0.06,
    },
    {
        vid: "057e",
        pid: "2006",
        vendor: "Nintendo",
        model: "Nintendo Switch Joy-Con (L)",
        platform: "nintendo",
        sensorType: "potentiometer",
        typicalCircularityPct: [7.5, 13.0],
        defaultDriftLimit: 0.07,
    },
    {
        vid: "057e",
        pid: "2007",
        vendor: "Nintendo",
        model: "Nintendo Switch Joy-Con (R)",
        platform: "nintendo",
        sensorType: "potentiometer",
        typicalCircularityPct: [7.5, 13.0],
        defaultDriftLimit: 0.07,
    },
    {
        vid: "28de",
        pid: "1205",
        vendor: "Valve",
        model: "Valve Steam Deck Built-in Controller",
        platform: "handheld",
        sensorType: "potentiometer",
        typicalCircularityPct: [4.5, 8.5],
        defaultDriftLimit: 0.05,
    },
    {
        vid: "2dc8",
        pid: "3106",
        vendor: "8BitDo",
        model: "8BitDo Ultimate Wireless (Hall Effect)",
        platform: "pc",
        sensorType: "hall-effect",
        typicalCircularityPct: [1.5, 5.0],
        defaultDriftLimit: 0.03,
    },
    {
        vid: "2dc8",
        pid: "3016",
        vendor: "8BitDo",
        model: "8BitDo Ultimate 2C Wireless (Hall Effect)",
        platform: "pc",
        sensorType: "hall-effect",
        typicalCircularityPct: [1.5, 4.8],
        defaultDriftLimit: 0.03,
    },
    {
        vid: "2dc8",
        pid: "6006",
        vendor: "8BitDo",
        model: "8BitDo Pro 2",
        platform: "pc",
        sensorType: "hall-effect",
        typicalCircularityPct: [2.0, 5.5],
        defaultDriftLimit: 0.04,
    },
    {
        vid: "3537",
        pid: "1010",
        vendor: "GameSir",
        model: "GameSir G7 SE (Hall Effect)",
        platform: "xbox",
        sensorType: "hall-effect",
        typicalCircularityPct: [1.2, 4.5],
        defaultDriftLimit: 0.03,
    },
    {
        vid: "3537",
        pid: "1068",
        vendor: "GameSir",
        model: "GameSir Cyclone 2 (TMR)",
        platform: "pc",
        sensorType: "tmr",
        typicalCircularityPct: [0.8, 3.8],
        defaultDriftLimit: 0.025,
    },
    {
        vid: "046d",
        pid: "c21d",
        vendor: "Logitech",
        model: "Logitech Gamepad F310",
        platform: "pc",
        sensorType: "potentiometer",
        typicalCircularityPct: [8.0, 14.0],
        defaultDriftLimit: 0.06,
    },
    {
        vid: "046d",
        pid: "c21f",
        vendor: "Logitech",
        model: "Logitech Wireless Gamepad F710",
        platform: "pc",
        sensorType: "potentiometer",
        typicalCircularityPct: [8.0, 14.0],
        defaultDriftLimit: 0.06,
    },
    {
        vid: "1532",
        pid: "0a29",
        vendor: "Razer",
        model: "Razer Wolverine V2",
        platform: "xbox",
        sensorType: "potentiometer",
        typicalCircularityPct: [5.5, 9.5],
        defaultDriftLimit: 0.05,
    },
];
const PROFILE_BY_PAIR = new Map(GAMEPAD_PROFILES.map((p) => [`${p.vid}:${p.pid}`, p]));
/**
 * Extracts normalized 4-hex-digit USB Vendor ID and Product ID from a browser Gamepad.id string.
 * Supports Chromium ("Vendor: 054c Product: 0ce6"), Firefox/Linux ("054c-0ce6-..."),
 * and generic "VID_054C&PID_0CE6" Windows HID strings.
 */
export function parseVidPid(gamepadId) {
    const s = String(gamepadId ?? "");
    // Chromium / Edge: "(STANDARD GAMEPAD Vendor: 054c Product: 0ce6)"
    const chromeMatch = s.match(/Vendor:\s*([0-9a-f]{1,4})\s+Product:\s*([0-9a-f]{1,4})/i);
    if (chromeMatch) {
        return {
            vid: chromeMatch[1].toLowerCase().padStart(4, "0"),
            pid: chromeMatch[2].toLowerCase().padStart(4, "0"),
        };
    }
    // Firefox / Linux: "054c-0ce6-DualSense Wireless Controller"
    const ffMatch = s.match(/^\s*([0-9a-f]{3,4})-([0-9a-f]{3,4})-/i);
    if (ffMatch) {
        return {
            vid: ffMatch[1].toLowerCase().padStart(4, "0"),
            pid: ffMatch[2].toLowerCase().padStart(4, "0"),
        };
    }
    // Windows HID path style: "VID_045E&PID_0B12"
    const winMatch = s.match(/VID_([0-9a-f]{4}).*?PID_([0-9a-f]{4})/i);
    if (winMatch) {
        return {
            vid: winMatch[1].toLowerCase(),
            pid: winMatch[2].toLowerCase(),
        };
    }
    return null;
}
const NAME_FALLBACKS = [
    { pattern: /dualsense\s+edge/i, pair: "054c:0df2" },
    { pattern: /dualsense|ps5/i, pair: "054c:0ce6" },
    { pattern: /dualshock\s*4|ps4/i, pair: "054c:09cc" },
    { pattern: /xbox.*elite.*2/i, pair: "045e:0b00" },
    { pattern: /xbox\s*(series|wireless|one|controller|360)/i, pair: "045e:0b12" },
    { pattern: /pro\s+controller/i, pair: "057e:2009" },
    { pattern: /joy-?con\s*\(?l\)?/i, pair: "057e:2006" },
    { pattern: /joy-?con\s*\(?r\)?/i, pair: "057e:2007" },
    { pattern: /steam\s*deck/i, pair: "28de:1205" },
    { pattern: /gamesir\s*g7/i, pair: "3537:1010" },
    { pattern: /8bitdo.*ultimate/i, pair: "2dc8:3106" },
];
/**
 * Identifies a controller from its browser `Gamepad.id` string via USB VID:PID
 * lookup with a clean name-pattern fallback.
 */
export function identifyGamepad(gamepadId) {
    const rawId = String(gamepadId ?? "");
    const vp = parseVidPid(rawId);
    if (vp) {
        const exact = PROFILE_BY_PAIR.get(`${vp.vid}:${vp.pid}`);
        if (exact) {
            return {
                matched: true,
                matchMethod: "vid-pid",
                vid: vp.vid,
                pid: vp.pid,
                rawId,
                displayName: exact.model,
                profile: exact,
            };
        }
    }
    for (const rule of NAME_FALLBACKS) {
        if (rule.pattern.test(rawId)) {
            const profile = PROFILE_BY_PAIR.get(rule.pair) ?? null;
            if (profile) {
                return {
                    matched: true,
                    matchMethod: "name-pattern",
                    vid: vp?.vid ?? null,
                    pid: vp?.pid ?? null,
                    rawId,
                    displayName: profile.model,
                    profile,
                };
            }
        }
    }
    const cleaned = rawId.replace(/\s*\(.*?\)\s*/g, " ").trim() || "Unknown HID Gamepad";
    return {
        matched: false,
        matchMethod: "unknown",
        vid: vp?.vid ?? null,
        pid: vp?.pid ?? null,
        rawId,
        displayName: cleaned,
        profile: null,
    };
}
