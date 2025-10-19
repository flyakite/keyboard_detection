# JIS Hardware Keyboard Detector

A browser-based tool for checking whether a physical **Japanese JIS keyboard** is connected to a computer.
The application detects hardware-level JIS keys directly in the browser and provides clear results, along with detailed environment information such as OS, browser, and device specs.

---

## What It Does

* Automatically detects **JIS hardware keys** in **Chromium browsers** using the [`navigator.keyboard.getLayoutMap()`](https://developer.mozilla.org/en-US/docs/Web/API/Keyboard/getLayoutMap) API.
* Falls back to a **manual key probe** that works in all browsers, including Safari and Firefox.
* Displays detection results and detailed reasoning for transparency.
* Sends detection data to Google Sheets for analysis and tracking.

---

## How It Detects a JIS Keyboard

JIS hardware keyboards include several extra physical keys not found on US or International layouts:

| Physical Key               | `KeyboardEvent.code` value |
| -------------------------- | -------------------------- |
| 無変換 (Non-Convert)          | `NonConvert`               |
| 変換 (Convert)               | `Convert`                  |
| かな (Kana)                  | `KanaMode`                 |
| ¥ key (right of Backspace) | `IntlYen`                  |
| ろ key (near Enter)         | `IntlRo`                   |

Detection works in two ways:

1. **Automatic mode (Chromium browsers)** – uses `getLayoutMap()` to determine if these physical keys exist.
2. **Manual probe mode** – users can click a text field and press the keys above; if any of their codes are detected, the keyboard is identified as JIS.

---

## Browser Support (2025)

| Browser / Platform                                    | `getLayoutMap()` API      | `keydown.code` (manual probe)                   | Status                                                                           |
| ----------------------------------------------------- | ------------------------- | ----------------------------------------------- | -------------------------------------------------------------------------------- |
| **Chrome (Windows/macOS/Linux)**                      | ✅ Supported since v69    | ✅ Full                                          | Automatic + manual detection works perfectly                                     |
| **Edge (Chromium)**                                   | ✅ Supported since v79    | ✅ Full                                          | Same as Chrome                                                                   |
| **Opera (Chromium)**                                  | ✅ Supported since v56    | ✅ Full                                          | Same as Chrome                                                                   |
| **Brave (Chromium)**                                  | ✅ Supported              | ✅ Full                                          | Same as Chrome                                                                   |
| **Firefox (Windows/macOS/Linux)**                     | ❌ Not supported          | ✅ Full                                          | Manual key probe works (`event.code`), but no auto-detection                     |
| **Safari (macOS)**                                    | ❌ Not supported          | ✅ Full                                          | Manual key probe works; press 無変換 / 変換 / かな / ¥ / ろ                              |
| **Chrome for Android**                                | ✅ Supported since v69    | ⚠️ Limited                                      | Some Androids fire key events if hardware keyboard connected                     |
| **Firefox for Android**                               | ❌ Not supported          | ⚠️ Limited                                      | Only with external keyboard, and not all keys surfaced                           |
| **Safari on iOS / iPadOS**                            | ❌ Not supported          | ❌ *No `keydown` events*                        | iOS virtual keyboard sends only `input` events; no hardware scan codes available |
| **All iOS browsers (Chrome, Edge, Firefox, WebView)** | ❌ Not supported          | ❌ *No key events*                              | All use Safari's WebKit engine; same limitation                                  |
| **Samsung Internet / Android WebView**                | ✅ Supported              | ⚠️ Limited                                      | Works with real hardware keyboards; not with virtual keyboard                    |

**Recommendation:** For reliable automatic detection, use Chrome or Edge on desktop. Other browsers can still perform manual detection.

---

## How to Use

1. Open the hosted web page in a supported browser.
2. The page automatically attempts to detect the keyboard using `getLayoutMap()`.
3. If the browser does not support this API, click the **Key Probe** field and press:
   * 無変換, 変換, かな, ¥, ろ
4. The detector logs the detected key codes and determines whether the keyboard is JIS.
5. Fill in optional fields (Location, Model, Notes).
6. Click **Post to Google Sheet** to save the detection data.

---

## Features

* **Automatic JIS detection** (Chromium browsers via Keyboard API)
* **Manual key probe** (cross-browser fallback)
* **Environment summary** (Browser, OS, screen, GPU, CPU/memory)
* **Clear step-by-step reasoning** for every detection result
* **Google Sheets integration** for data collection and analysis
* **JSON export** (copy to clipboard or download)
* **Dark mode support**

---

## Data Collected

Each detection record includes:

- **Timestamp** - When the detection was performed
- **Location** - User-provided location (e.g., "Tokyo Office")
- **Model** - Device model (e.g., "MacBook Pro 14")
- **Verdict** - Detection result: "Likely JIS", "Not Detected", or "Unknown"
- **Signals** - Raw keyboard layout map data (JSON)
- **Key Probe Hits** - Which JIS keys were manually detected
- **Environment** - Browser, OS, platform, device pixel ratio
- **Notes** - User-provided notes or observations

---

## Technical Details

### Detection Logic

1. **Check API support**: Tests if `navigator.keyboard.getLayoutMap()` is available
2. **Read layout map**: Queries for JIS-specific key codes (`IntlYen`, `IntlRo`, `NonConvert`, `Convert`, `KanaMode`)
3. **Determine verdict**: If ANY JIS key is present → "Likely JIS"
4. **Manual fallback**: User can press keys to confirm if auto-detection isn't available

### Files

- **index.html** - Main application (single-page HTML/CSS/JS)
- **Code.gs** - Google Apps Script backend for Google Sheets integration
- **README.md** - This file

---

## Browser Limitations

### iOS / iPadOS
- **No hardware keyboard detection** - iOS browsers don't expose `keydown` events for virtual keyboards
- **Workaround**: Connect a physical Bluetooth/USB keyboard, but key codes may still not be surfaced

### Firefox / Safari
- **No automatic detection** - `getLayoutMap()` API not supported
- **Manual detection works** - Users can press JIS keys in the probe field

### Android
- **Variable support** - Works with physical keyboards, but virtual keyboards don't send proper key codes
- **Chromium browsers recommended** - Better keyboard API support

### macOS Keyboard Detection Issues

**Important:** macOS sometimes misidentifies keyboard hardware types, which affects browser detection:

- **Operating System Layer**: `getLayoutMap()` returns data from the OS. If macOS incorrectly thinks your keyboard is ISO (or is in an inconsistent state after switching input sources, drivers, or devices), the layout map may include an `IntlBackslash` entry even if your physical keyboard has no key there.

- **Three Hardware Types**: Apple recognizes three keyboard hardware types on macOS—**ANSI**, **ISO**, and **JIS**. Their detection sometimes requires using the "Keyboard Setup Assistant" (found in System Settings → Keyboard). If the OS chose the wrong type, web APIs inherit that mistake.

- **Common Scenarios**:
  - Switching between input methods (e.g., ABC ↔ Japanese)
  - Using Japanese-region Macs with US keyboards
  - Connecting/disconnecting external keyboards
  - Driver or system updates

- **Impact**: Browser APIs may report `IntlBackslash`, `IntlRo`, or other international keys that don't physically exist on your keyboard.

- **Solution**: This tool uses **dual verification** (layout map + actual key events) to reduce false positives, especially on macOS. Physical key testing is more reliable than API-only detection.


# Other Keyboard Layout Reference

| Layout type / Region                | Distinguishing key codes or signals                                                           | Detectable via `getLayoutMap()`                 | Detectable via `keydown.code` | Typical country / notes                                                |
| ----------------------------------- | --------------------------------------------------------------------------------------------- | ----------------------------------------------- | ----------------------------- | ---------------------------------------------------------------------- |
| **US ANSI**                         | No `IntlYen`, no `IntlRo`, no duplicate `Backslash`                                           | ✅ (standard)                                    | ✅                             | 🇺🇸 US English layout                                                 |
| **Japanese JIS**                    | `IntlYen`, `IntlRo`, `NonConvert`, `Convert`, `KanaMode`                                      | ✅ (Chromium only)                               | ✅ (all browsers)              | 🇯🇵 Unique JIS hardware; fully detectable                             |
| **ISO (UK / DE / FR / etc.)**       | `IntlBackslash` key between Left Shift and Z                                                  | ✅                                               | ✅                             | 🇬🇧 🇩🇪 🇫🇷 and most EU layouts                                     |
| **Nordic / Scandinavian**           | `IntlBackslash` + extra bracket keys                                                          | ✅                                               | ✅                             | 🇸🇪 🇩🇰 🇫🇮 physical ISO variants                                   |
| **ABNT2 (Brazil)**                  | `IntlBackslash` + `IntlRo` sometimes used for ç key                                           | ✅                                               | ✅                             | 🇧🇷 Brazilian Portuguese layout                                       |
| **AZERTY (French)**                 | Same physical layout as ISO but `getLayoutMap()` shows swapped `A↔Q`, `Z↔W`                   | ✅ (via character map)                           | ⚠️ (`code` same as ISO)       | 🇫🇷 Character-based detection only                                    |
| **Dvorak / Colemak (custom)**       | `event.code` stays US-like; `getLayoutMap()` shows remapped chars (`KeyA`→`Apostrophe`, etc.) | ✅ (via character map)                           | ⚠️ (no unique codes)          | 🧩 Layout variants within US hardware                                  |
| **Korean (Hangul 2-Set / 3-Set)**   | `Lang1` (한/영), `Lang2` (한자)                                                                   | ⚠️ Shows Hangul letters on keys but same matrix | ✅ detect `Lang1` / `Lang2`    | 🇰🇷 Distinct IME keys on Korean hardware                              |
| **Simplified Chinese (Mainland)**   | None – same as US layout                                                                      | ❌                                               | ❌                             | 🇨🇳 Uses Pinyin/Wubi IME; detect via `navigator.language === "zh-CN"` |
| **Traditional Chinese (Taiwan)**    | None – US layout with Zhuyin legends                                                          | ❌                                               | ❌                             | 🇹🇼 Detect via locale `"zh-TW"`                                       |
| **Traditional Chinese (Hong Kong)** | None – UK layout with Cangjie IME                                                             | ❌                                               | ❌                             | 🇭🇰 Detect via locale `"zh-HK"`                                       |


## Distinguish `IntlBackslash` among ISO / Nordic / ABNT2

This tool uses **dual verification** to avoid false positives, especially on macOS where the OS may misidentify keyboard hardware.

### Detection Strategy

| Layout                           | Map Signal (`getLayoutMap()`)                                                                   | Character Signature                                                                                  | Key Event Verification                           | Confidence Level                                             |
| -------------------------------- | ----------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- | ------------------------------------------------ | ------------------------------------------------------------ |
| **ABNT2 (Brazil)**               | `IntlRo` → contains `"ç"`                                                                       | ✅ Presence of **ç** in `IntlRo` mapping                                                             | Optional (auto-confirmed by character)           | **High** - unique character signature                        |
| **Nordic / Scandinavian**        | `IntlBackslash` exists + Nordic letters present                                                 | ✅ Map contains `Å`, `Ä`, `Ö`, `Æ`, or `Ø`                                                           | Optional (auto-confirmed by character)           | **High** - character signature match                         |
| **ISO (UK/DE/FR/etc.)**          | `IntlBackslash` → `"<"`, `"\\"`, `"§"`, etc.                                                    | ⚠️ No unique characters (generic ISO)                                                                | ✅ **Required on macOS** to confirm physical key | **Low** (tentative) → **High** (after key press)             |
| **ISO (UK/DE/FR/etc.) - macOS**  | `IntlBackslash` exists but not pressed                                                          | None                                                                                                 | ❌ No `IntlBackslash` key event detected         | **Low** - marked as "Tentative" (likely false positive)      |
| **US ANSI**                      | No `IntlBackslash` in map                                                                       | No international characters                                                                          | N/A                                              | **High** - no international keys                             |

### How It Works

1. **ABNT2 Detection** (High confidence, automatic)
   - If `map.get("IntlRo")` contains `ç` → immediately classified as ABNT2
   - No key press needed - character signature is unique

2. **Nordic Detection** (High confidence, automatic)
   - If `IntlBackslash` exists AND map contains Nordic letters (`Å Ä Ö Æ Ø`)
   - No key press needed - character signature confirms layout

3. **Generic ISO Detection** (Confidence varies by platform)
   - **On Windows/Linux**: Medium confidence based on map signal alone
   - **On macOS**: Marked as "Tentative" until user presses the key between Left Shift and Z
   - Reason: macOS frequently misreports keyboard hardware, causing false positives

4. **Verification via Key Press**
   - When user presses `IntlBackslash` key (physical key between Shift and Z)
   - Detection automatically upgrades from "Tentative" to "Confirmed"
   - Confidence level changes from **Low** → **High**

### Example: macOS False Positive Handling

**Initial Detection** (map-only):
```
Layout: ISO (UK/DE/FR/etc.) - Tentative
Details: Map shows IntlBackslash → "§", but no key event detected yet.
         Press key between Shift and Z to confirm.
Confidence: Low - macOS map-only (needs confirmation)
```

**After User Presses Key** (if they have real ISO keyboard):
```
Layout: ISO (UK/DE/FR/etc.)
Details: IntlBackslash → "§" (confirmed by key press)
Confidence: High - confirmed by key event
```

**If Key Never Pressed** (likely false positive):
```
Layout: ISO (UK/DE/FR/etc.) - Tentative
Confidence: Low - macOS map-only (needs confirmation)
→ User knows this may not be accurate
```

This approach eliminates false positives while maintaining accurate detection for real ISO keyboards.
