# 🛡️ MSFVenome Shield

**MSFVenome Shield** is a comprehensive Manifest V3 browser extension for **Brave** and Chromium-based browsers (Chrome, Edge, Brave, Vivaldi), providing anti-fingerprinting, tracker & ad blocking, a built-in firewall, and continuous DNS-over-HTTPS (DoH) rotation.

> ⚠️ **Compatibility:** This extension is designed for Chromium browsers that support `declarativeNetRequest` dynamic rules. It is **not** a Firefox extension (Firefox uses a different extension API and permission model).

## ⬇️ Download

- **Latest release with a ready-to-extract ZIP:** [MSFVenome Shield v2.0.0](https://github.com/anyon142/msfvenome-shield/releases/tag/v2.0.0) — download `MSFVenome-Shield_v2.0.0.zip`, extract it, then follow the steps below.
- **Source code:** [github.com/anyon142/msfvenome-shield](https://github.com/anyon142/msfvenome-shield) (clone or fork it).

---

## 🚀 Installation (Developer Mode)

1. Download or clone this repository, or copy the folder containing `manifest.json` to a permanent location on your PC (e.g. `C:\MSFVenome-Shield`). **Do not** move it later while the extension is loaded — reload it after any move.
2. Open your browser's extension page:
   - **Brave:** `brave://extensions/`
   - **Chrome:** `chrome://extensions/`
   - **Edge:** `edge://extensions/`
3. Turn on **Developer mode** (toggle switch in the bottom-left / top-right corner of the page).
4. Click **Load unpacked** and select the folder that contains `manifest.json` (the `browser-fingerprint-extension` folder itself, not its parent).
5. The extension appears in the list. Click **Details** → **Extension options** to configure it, and pin it to the toolbar for quick access.
6. **Reload after any code change:** click the circular **↻ reload** arrow on the extension's card, then hard-refresh the sites you were on (`Ctrl + Shift + R`).
7. To update the extension later: replace the folder contents, then click **↻ reload** on the extension card (or remove and re-load the folder).

> 💡 Installing from a Git clone: run `git clone <repo-url>` and then load the clone's `browser-fingerprint-extension` folder, or point the browser at the folder that directly contains `manifest.json`.

---

## ✨ Features

### 1. Coherent Identity Profiles & Auto-Versioning
- **14 aligned profiles** for Windows 11/10 (Chrome, Edge, Firefox), macOS (Chrome M2/M3 Max, Safari), Linux (Firefox/Chrome), Android (Chrome on Galaxy S24) and iOS (Safari).
- Automatic Chrome/Firefox **version rotation** so the UA, `Sec-CH-UA` brand versions and platform signals stay mutually consistent.
- Matches `User-Agent`, `Sec-CH-UA`, `Sec-CH-UA-Platform`, `Accept-Language`, `navigator.platform`, `WebGL` renderer, `Screen`, and `Hardware` **as one bundle** — which is what makes the fingerprint look real instead of spoofed piecemeal.

### 2. Automatic Full-Identity Rotation (Auto-Rotate All)
- Rotates profile, session seed, battery, geolocation/timezone, and DoH provider automatically.
- Rotation can run on a timer or at browser startup. Enable it in **Options → Identity & Headers** or the popup's **Auto-Rotate All** switch.

### 3. Hardened Anti-Fingerprinting (MAIN world injection)
- **Canvas & OffscreenCanvas:** deterministic session-seeded or random per-call noise (intensity `1–5`).
- **WebGL / WebGL2:** spoofs `VENDOR`, `RENDERER`, `VERSION`, `SHADING_LANGUAGE_VERSION`, and adds `readPixels` noise.
- **AudioContext:** noise injection on `AnalyserNode` and `AudioBuffer.getChannelData`.
- **Fonts & ClientRects:** patches `measureText`, `FontFaceSet.check`, `Element`/`Range` `getBoundingClientRect` & `getClientRects`, and protects offscreen font-probe elements (without mutating page layout).
- **Navigator & Hardware:** `Function.prototype.toString` native masking, stable cached `plugins` / `userAgentData` objects, `hardwareConcurrency`, `deviceMemory`, `maxTouchPoints`, `getBattery`, `navigator.connection`, `speechSynthesis.getVoices`, and peripheral API blocking (Bluetooth, USB, Serial, HID).
- **WebRTC, Geolocation & Timezone:** browser-level `webRTCIPHandlingPolicy` + JS ICE filtering + full `Intl.DateTimeFormat` / `Date` timezone alignment.

### 4. AdBlock & Tracker Firewall (`Strict` / `Standard` / `Off`)
- Up to **25,000+ dynamic `declarativeNetRequest` rules** across filter categories: HaGeZi, OISD, 1Hosts, StevenBlack, AdGuard, EasyList, EasyPrivacy, uBlock, URLhaus, ThreatFox, Phishing Army, Block List Project, and more.
- **Strict** mode additionally blocks ping/csp-report requests and third-party domain-type rules for the same lists.
- **Custom Filter List URLs** (add your own lists), custom blocked/allowed domains, per-site **Whitelist**, and **Cosmetic CSS** ad hiding (cookie banners, social widgets).
- Filtering mode is fully controllable per site via the popup and globally in Options.

### 5. Continuous DoH Rotation
- Rotates and tests **Cloudflare, Google, Quad9, AdGuard, Mullvad, and NextDNS** DoH providers.
- Useful for changing your resolver fingerprint without leaving the extension.

### 6. Extras
- **No Save button anywhere:** settings persist immediately (instant in the popup, debounced in Options).
- **Whitelist per site:** disable blocking/fingerprinting on a single site without turning the extension off.
- **Filter modes:** `Standard` (balanced), `Strict` (aggressive, adds ping/csp-report + third-party rules) or `Off` (tracking scripts still allowed but fingerprinting stays active).

---

## ⚙️ Settings overview

| Tab | What you control |
| --- | --- |
| Identity & Headers | Profile selection, Auto-Rotate All, version rotation, header stripping (`Accept-Language`, `Referer`, `ETag`), navigator extras (`connection`, hardware APIs) |
| Fingerprint Vectors | Canvas / WebGL / Audio / Fonts / ClientRects / Hardware toggles and intensities |
| WebRTC / Geo / TZ | WebRTC policy, geolocation spoofing, timezone preset |
| WebGL / Screen / Hardware | Screen resolution / DPR spoofing, hardware API blocking |
| AdBlock & Filter Lists | Filter mode (Standard / Strict / Off), per-list toggles, custom filter URLs, blocked/allowed/whitelisted domains |
| DoH | Provider selection, rotation, connectivity test |

Everything saves **automatically** (instant in the popup, debounced in Options). There is no Save button to get stuck on.

---

## 🧪 Testing the extension

1. Load it as described in **Installation**.
2. Open the popup and confirm the status shows the extension as **ON** and the current profile name.
3. Open **Extension options** and switch **Filter mode** to `Strict` or `Standard`.
4. Visit a test page such as `https://coveryourtracks.eff.org` or `https://browserleaks.com/canvas` and check the reported values.
5. Reload the extension after changing code, then refresh the test page.

---

## 🔧 Troubleshooting

**The extension does nothing / the popup shows stale data**
- Click **↻ reload** on the extension card in `brave://extensions/`.
- Refresh the page(s) you had open (`Ctrl + Shift + R`).

**The extension disappears or "cannot be loaded"**
- Make sure the folder containing `manifest.json` is intact (all subfolders: `src`, `popup`, `options`, `icons`).
- If you moved or renamed the folder, reload it again from the new location.
- Check that Developer mode is still enabled.

**Cloudflare / "challenge" loop (too many verifications, captcha loop)**
1. Set the browser's WebRTC policy to **Default** if you had changed it: `brave://settings/privacy` → WebRTC, or the enterprise policy `WebRtcIPHandlingPolicy`.
2. If the loop started right after enabling **UA spoofing**, turn UA spoofing **off** — a mismatched UA can trigger bot challenges.
3. Clear cookies/site data for the problematic site and reload the page.
4. Disable the extension on that specific site if the site is incompatible, then re-enable it elsewhere.
5. Reload the extension and re-test.

**Nothing is saved / settings keep resetting**
- Confirm the browser profile is the one where you loaded the extension (not a guest or temporary profile).
- Check that the extension has permission to run and that "Allow in Incognito" is enabled if you need it there.
- Do not run two copies of the extension with different folders at the same time; remove the older one.

**DNS / DoH does not change system DNS**
- This extension controls the **browser's** DNS-over-HTTPS resolver. It cannot change the OS-wide resolver.
- In `brave://settings/security`, enable **Use secure DNS** and choose a provider, or let the extension apply its own DoH setting.
- Updating the OS DNS configuration requires a different, system-level tool.

**Filter lists fail to load**
- Check your internet connection and that the list URLs are public and reachable.
- A list that blocks too many domains can break a site; add the site to the **Allowed / Whitelist** list in Options → AdBlock & Filter Lists.

**Slowness or high memory**
- Loading 25,000+ rules is the heaviest part. Switch filter mode to `Standard` or `Off` temporarily, or reduce the number of enabled lists.

---

## 📦 Repository layout

```
browser-fingerprint-extension/
├── manifest.json          # MV3 manifest (name: MSFVenome Shield, v2.0.0)
├── README.md              # this file
├── .gitignore             # excludes build output, secrets (*.pem/*.key), logs and local state
├── icons/                 # 16/48/128 PNG icons
├── popup/                 # popup.html / popup.css / popup.js (quick controls + auto-save)
├── options/               # options.html / options.css / options.js (6 tabs + auto-save)
└── src/
    ├── background.js      # service worker: profiles, firewall, rotation, messaging
    ├── config.js          # profiles, geo presets, version tables, defaults, merge/save
    ├── content.js         # isolated world: config push + cosmetic CSS
    ├── inject_main.js     # MAIN world: canvas/WebGL/audio/fonts/navigator patches
    ├── filters.js         # filter lists, parsing, blocked-domain/URL-pattern building
    └── dns.js             # DoH rotation and testing
```

---

## 📄 License & disclaimer

This project is provided as-is for privacy and testing purposes. You are responsible for complying with the terms of the websites and services you use, and with any local law. Anti-fingerprinting can cause some sites to behave differently; use the whitelist or turn the affected feature off when that happens.