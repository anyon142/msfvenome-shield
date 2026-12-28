# 🛡️ MSFVenome Shield

**MSFVenome Shield** is a comprehensive Manifest V3 browser extension for **Brave** and Chromium-based browsers, providing anti-fingerprinting, tracker & ad blocking, and continuous DNS-over-HTTPS (DoH) rotation.

## ✨ Features

- **Coherent Identity Profiles & Auto-Versioning**: 14 aligned profiles (Windows, macOS, Linux, Android, iOS) with automatic Chrome/Firefox version rotation and matching `User-Agent`, `Sec-CH-UA`, `Sec-CH-UA-Platform`, `navigator.platform`, `WebGL`, `Screen`, and `Hardware`.
- **Automatic Full-Identity Rotation (`Auto-Rotate All`)**: Periodically rotates profile, session seed, battery, geolocation/timezone, and DoH provider automatically (or on browser startup).
- **Hardened Anti-Fingerprinting (`MAIN` world)**:
  - **Canvas & OffscreenCanvas**: Deterministic session-seeded or random per-call noise (`1–5` intensity).
  - **WebGL / WebGL2**: Spoofs `VENDOR`, `RENDERER`, `VERSION`, `SHADING_LANGUAGE_VERSION`, and `readPixels`.
  - **AudioContext**: Noise injection on `AnalyserNode` and `AudioBuffer.getChannelData`.
  - **Fonts & ClientRects**: `measureText`, `FontFaceSet.check`, `Element`/`Range` `getBoundingClientRect` & `getClientRects`, and offscreen font-probe protection.
  - **Navigator & Hardware**: `Function.prototype.toString` native masking, normalized `plugins`, `userAgentData`, `hardwareConcurrency`, `deviceMemory`, `maxTouchPoints`, `getBattery`, `navigator.connection`, `speechSynthesis.getVoices`, and peripheral API blocking (Bluetooth, USB, Serial, HID).
  - **WebRTC, Geolocation & Timezone**: Browser-level `webRTCIPHandlingPolicy` + JS ICE filtering + full `Intl.DateTimeFormat` / `Date` timezone alignment.
- **AdBlock & Tracker Firewall (`Strict` / `Standard` / `Off`)**:
  - Up to **25,000+ dynamic DNR rules** across 9 filter categories (HaGeZi, OISD, 1Hosts, StevenBlack, AdGuard, EasyList, EasyPrivacy, uBlock, URLhaus, ThreatFox, Phishing Army, Block List Project, etc.).
  - Custom Filter List URLs, custom blocked/allowed domains, per-site **Whitelist**, and Cosmetic CSS ad hiding.
- **Continuous DoH Rotation**: Rotates and tests Cloudflare, Google, Quad9, AdGuard, Mullvad, and NextDNS DoH providers.

## 🚀 Installation (Developer Mode)

1. Open `brave://extensions/` (or `chrome://extensions/`).
2. Enable **Developer mode**.
3. Click **Load unpacked** and select the extension folder.
