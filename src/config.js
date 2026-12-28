// Configuration, Coherent Identity Profiles, Auto-Rotation & Filter Modes for ShieldFP Pro

export const DOH_PROVIDERS = [
  { id: 'cloudflare', name: 'Cloudflare (1.1.1.1)', url: 'https://cloudflare-dns.com/dns-query', ip: '1.1.1.1' },
  { id: 'google', name: 'Google (8.8.8.8)', url: 'https://dns.google/dns-query', ip: '8.8.8.8' },
  { id: 'quad9', name: 'Quad9 (9.9.9.9)', url: 'https://dns.quad9.net/dns-query', ip: '9.9.9.9' },
  { id: 'adguard', name: 'AdGuard (94.140.14.14)', url: 'https://dns.adguard-dns.com/dns-query', ip: '94.140.14.14' },
  { id: 'mullvad', name: 'Mullvad DoH', url: 'https://dns.mullvad.net/dns-query', ip: '194.242.2.2' },
  { id: 'nextdns', name: 'NextDNS (45.90.28.0)', url: 'https://dns.nextdns.io', ip: '45.90.28.0' }
];

export const GEO_PRESETS = [
  { label: 'London, UK', lat: 51.5074, lon: -0.1278, tz: 'Europe/London' },
  { label: 'New York, US', lat: 40.7128, lon: -74.0060, tz: 'America/New_York' },
  { label: 'Los Angeles, US', lat: 34.0522, lon: -118.2437, tz: 'America/Los_Angeles' },
  { label: 'Toronto, CA', lat: 43.6532, lon: -79.3832, tz: 'America/Toronto' },
  { label: 'Frankfurt, DE', lat: 50.1109, lon: 8.6821, tz: 'Europe/Berlin' },
  { label: 'Paris, FR', lat: 48.8566, lon: 2.3522, tz: 'Europe/Paris' },
  { label: 'Amsterdam, NL', lat: 52.3676, lon: 4.9041, tz: 'Europe/Amsterdam' },
  { label: 'Zurich, CH', lat: 47.3769, lon: 8.5417, tz: 'Europe/Zurich' },
  { label: 'Dubai, AE', lat: 25.2048, lon: 55.2708, tz: 'Asia/Dubai' },
  { label: 'Riyadh, SA', lat: 24.7136, lon: 46.6753, tz: 'Asia/Riyadh' },
  { label: 'Singapore, SG', lat: 1.3521, lon: 103.8198, tz: 'Asia/Singapore' },
  { label: 'Tokyo, JP', lat: 35.6762, lon: 139.6503, tz: 'Asia/Tokyo' },
  { label: 'Sydney, AU', lat: -33.8688, lon: 151.2093, tz: 'Australia/Sydney' }
];

export const CHROME_VERSIONS = ['130.0.0.0', '131.0.0.0', '132.0.0.0', '133.0.0.0', '134.0.0.0', '135.0.0.0'];
export const FIREFOX_VERSIONS = ['132.0', '133.0', '134.0', '135.0', '136.0'];

export const IDENTITY_PROFILES = [
  {
    id: 'win11_chrome_rtx',
    label: 'Windows 11 — Chrome (NVIDIA RTX 3060)',
    browser: 'chrome',
    uaTemplate: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/{VER} Safari/537.36',
    platform: 'Win32',
    secPlatform: '"Windows"',
    webglVendor: 'Google Inc. (NVIDIA)',
    webglRenderer: 'ANGLE (NVIDIA, NVIDIA GeForce RTX 3060 Direct3D11 vs_5_0 ps_5_0, D3D11)',
    screen: { width: 1920, height: 1080, colorDepth: 24, pixelRatio: 1 },
    cores: 8,
    memory: 8,
    languages: ['en-US', 'en']
  },
  {
    id: 'win11_chrome_rtx4080',
    label: 'Windows 11 — Chrome (NVIDIA RTX 4080)',
    browser: 'chrome',
    uaTemplate: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/{VER} Safari/537.36',
    platform: 'Win32',
    secPlatform: '"Windows"',
    webglVendor: 'Google Inc. (NVIDIA)',
    webglRenderer: 'ANGLE (NVIDIA, NVIDIA GeForce RTX 4080 Direct3D11 vs_5_0 ps_5_0, D3D11)',
    screen: { width: 2560, height: 1440, colorDepth: 24, pixelRatio: 1 },
    cores: 16,
    memory: 32,
    languages: ['en-US', 'en']
  },
  {
    id: 'win11_chrome_intel',
    label: 'Windows 11 — Chrome (Intel UHD 630)',
    browser: 'chrome',
    uaTemplate: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/{VER} Safari/537.36',
    platform: 'Win32',
    secPlatform: '"Windows"',
    webglVendor: 'Google Inc. (Intel)',
    webglRenderer: 'ANGLE (Intel, Intel(R) UHD Graphics 630 Direct3D11 vs_5_0 ps_5_0, D3D11)',
    screen: { width: 1536, height: 864, colorDepth: 24, pixelRatio: 1.25 },
    cores: 8,
    memory: 8,
    languages: ['en-US', 'en']
  },
  {
    id: 'win11_chrome_amd',
    label: 'Windows 11 — Chrome (AMD Radeon RX 6700 XT)',
    browser: 'chrome',
    uaTemplate: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/{VER} Safari/537.36',
    platform: 'Win32',
    secPlatform: '"Windows"',
    webglVendor: 'Google Inc. (AMD)',
    webglRenderer: 'ANGLE (AMD, AMD Radeon RX 6700 XT Direct3D11 vs_5_0 ps_5_0, D3D11)',
    screen: { width: 2560, height: 1440, colorDepth: 24, pixelRatio: 1 },
    cores: 12,
    memory: 16,
    languages: ['en-US', 'en']
  },
  {
    id: 'win10_edge',
    label: 'Windows 10 — Microsoft Edge (NVIDIA GTX 1660)',
    browser: 'chrome',
    uaTemplate: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/{VER} Safari/537.36 Edg/{VER}',
    platform: 'Win32',
    secPlatform: '"Windows"',
    webglVendor: 'Google Inc. (NVIDIA)',
    webglRenderer: 'ANGLE (NVIDIA, NVIDIA GeForce GTX 1660 SUPER Direct3D11 vs_5_0 ps_5_0, D3D11)',
    screen: { width: 1920, height: 1080, colorDepth: 24, pixelRatio: 1 },
    cores: 8,
    memory: 8,
    languages: ['en-US', 'en']
  },
  {
    id: 'win11_firefox',
    label: 'Windows 11 — Firefox (NVIDIA RTX 3070)',
    browser: 'firefox',
    uaTemplate: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:{VER}) Gecko/20100101 Firefox/{VER}',
    platform: 'Win32',
    secPlatform: '"Windows"',
    webglVendor: 'NVIDIA Corporation',
    webglRenderer: 'NVIDIA GeForce RTX 3070/PCIe/SSE2',
    screen: { width: 1920, height: 1080, colorDepth: 24, pixelRatio: 1 },
    cores: 8,
    memory: 16,
    languages: ['en-US', 'en']
  },
  {
    id: 'macos_chrome_m2',
    label: 'macOS Sequoia — Chrome (Apple M2 Pro)',
    browser: 'chrome',
    uaTemplate: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/{VER} Safari/537.36',
    platform: 'MacIntel',
    secPlatform: '"macOS"',
    webglVendor: 'Google Inc. (Apple)',
    webglRenderer: 'ANGLE (Apple, ANGLE Metal Renderer: Apple M2 Pro, Unspecified Version)',
    screen: { width: 1440, height: 900, colorDepth: 24, pixelRatio: 2 },
    cores: 10,
    memory: 16,
    languages: ['en-US', 'en']
  },
  {
    id: 'macos_chrome_m3max',
    label: 'macOS Sequoia — Chrome (Apple M3 Max)',
    browser: 'chrome',
    uaTemplate: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/{VER} Safari/537.36',
    platform: 'MacIntel',
    secPlatform: '"macOS"',
    webglVendor: 'Google Inc. (Apple)',
    webglRenderer: 'ANGLE (Apple, ANGLE Metal Renderer: Apple M3 Max, Unspecified Version)',
    screen: { width: 1728, height: 1117, colorDepth: 24, pixelRatio: 2 },
    cores: 14,
    memory: 32,
    languages: ['en-US', 'en']
  },
  {
    id: 'macos_safari',
    label: 'macOS Sequoia — Safari 18 (Apple M3)',
    browser: 'safari',
    uaTemplate: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.2 Safari/605.1.15',
    platform: 'MacIntel',
    secPlatform: '"macOS"',
    webglVendor: 'Apple Inc.',
    webglRenderer: 'Apple GPU',
    screen: { width: 1728, height: 1117, colorDepth: 24, pixelRatio: 2 },
    cores: 8,
    memory: 16,
    languages: ['en-US', 'en']
  },
  {
    id: 'linux_firefox',
    label: 'Linux x86_64 — Firefox (Mesa Intel)',
    browser: 'firefox',
    uaTemplate: 'Mozilla/5.0 (X11; Linux x86_64; rv:{VER}) Gecko/20100101 Firefox/{VER}',
    platform: 'Linux x86_64',
    secPlatform: '"Linux"',
    webglVendor: 'Intel',
    webglRenderer: 'Mesa Intel(R) UHD Graphics 620 (KBL GT2)',
    screen: { width: 1920, height: 1080, colorDepth: 24, pixelRatio: 1 },
    cores: 8,
    memory: 8,
    languages: ['en-US', 'en']
  },
  {
    id: 'linux_chrome',
    label: 'Linux x86_64 — Chrome (NVIDIA RTX 4070)',
    browser: 'chrome',
    uaTemplate: 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/{VER} Safari/537.36',
    platform: 'Linux x86_64',
    secPlatform: '"Linux"',
    webglVendor: 'Google Inc. (NVIDIA Corporation)',
    webglRenderer: 'ANGLE (NVIDIA Corporation, NVIDIA GeForce RTX 4070/PCIe/SSE2, OpenGL 4.5.0)',
    screen: { width: 2560, height: 1440, colorDepth: 24, pixelRatio: 1 },
    cores: 16,
    memory: 16,
    languages: ['en-US', 'en']
  },
  {
    id: 'android_chrome',
    label: 'Android 15 — Chrome Mobile (Pixel 9)',
    browser: 'chrome',
    uaTemplate: 'Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/{VER} Mobile Safari/537.36',
    platform: 'Linux armv81',
    secPlatform: '"Android"',
    webglVendor: 'Google Inc. (ARM)',
    webglRenderer: 'ANGLE (ARM, Mali-G715, OpenGL ES 3.2)',
    screen: { width: 412, height: 915, colorDepth: 24, pixelRatio: 2.625 },
    cores: 8,
    memory: 8,
    languages: ['en-US', 'en']
  },
  {
    id: 'android_s24',
    label: 'Android 15 — Chrome Mobile (Galaxy S24 Ultra)',
    browser: 'chrome',
    uaTemplate: 'Mozilla/5.0 (Linux; Android 15; SM-S928B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/{VER} Mobile Safari/537.36',
    platform: 'Linux armv81',
    secPlatform: '"Android"',
    webglVendor: 'Qualcomm',
    webglRenderer: 'Adreno (TM) 750',
    screen: { width: 412, height: 892, colorDepth: 24, pixelRatio: 3 },
    cores: 8,
    memory: 12,
    languages: ['en-US', 'en']
  },
  {
    id: 'ios_safari',
    label: 'iOS 18 — Mobile Safari (iPhone 16 Pro)',
    browser: 'safari',
    uaTemplate: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.2 Mobile/15E148 Safari/604.1',
    platform: 'iPhone',
    secPlatform: '"iOS"',
    webglVendor: 'Apple Inc.',
    webglRenderer: 'Apple GPU',
    screen: { width: 402, height: 874, colorDepth: 24, pixelRatio: 3 },
    cores: 6,
    memory: 8,
    languages: ['en-US', 'en']
  }
];

export function buildProfileUA(profile, versionOverride = null) {
  if (!profile) return '';
  let ver = versionOverride;
  if (!ver) {
    ver = profile.browser === 'firefox'
      ? FIREFOX_VERSIONS[Math.floor(Math.random() * FIREFOX_VERSIONS.length)]
      : CHROME_VERSIONS[Math.floor(Math.random() * CHROME_VERSIONS.length)];
  }
  return profile.uaTemplate.replace(/\{VER\}/g, ver);
}

export const DEFAULT_CONFIG = {
  enabled: true,
  activeProfileId: 'win11_chrome_rtx',
  seed: Math.floor(Math.random() * 1000000) + 1,

  autoRotate: {
    enabled: false,
    intervalMinutes: 10,
    rotateOnStartup: false,
    rotateProfile: true,
    rotateSeed: true,
    rotateGeo: false,
    rotateDns: true,
    lastAutoRotatedAt: null
  },

  fingerprint: {
    enabled: true,
    canvas: true,
    webgl: true,
    audio: true,
    font: true,
    rects: true,
    screen: false,
    hardware: true,
    battery: true,
    navigator: true,
    webrtc: true
  },

  canvas: {
    mode: 'noise', // 'noise' | 'random' | 'off'
    intensity: 1
  },

  userAgent: {
    enabled: false,
    customUA: buildProfileUA(IDENTITY_PROFILES[0], '131.0.0.0'),
    platform: IDENTITY_PROFILES[0].platform,
    secPlatform: IDENTITY_PROFILES[0].secPlatform,
    secChUa: '"Google Chrome";v="131", "Chromium";v="131", "Not_A Brand";v="24"',
    languages: ['en-US', 'en']
  },

  headers: {
    dnt: true,
    secGpc: true,
    stripReferer: false,
    stripEtag: false
  },

  navigator: {
    maxTouchPoints: 0,
    doNotTrack: '1',
    webdriver: false,
    pdfViewerEnabled: true,
    spoofPlugins: true,
    spoofVoices: true,
    spoofConnection: true,
    connectionType: '4g',
    blockHardwareAPIs: true
  },

  webrtc: {
    enabled: true,
    policy: 'default_public_interface_only',
    blockJS: false,
    spoofMediaDevices: true
  },

  geolocation: {
    enabled: false,
    latitude: 51.5074,
    longitude: -0.1278,
    accuracy: 50
  },

  timezone: {
    enabled: false,
    timezone: 'UTC'
  },

  fonts: {
    enabled: true,
    mode: 'noise',
    allowedFonts: ['Arial', 'Helvetica', 'Times New Roman', 'Courier New', 'Verdana', 'Georgia', 'Tahoma']
  },

  webgl: {
    enabled: true,
    vendor: IDENTITY_PROFILES[0].webglVendor,
    renderer: IDENTITY_PROFILES[0].webglRenderer,
    version: 'WebGL 1.0 (OpenGL ES 2.0 Chromium)',
    shadingLanguageVersion: 'WebGL GLSL ES 1.0 (OpenGL ES GLSL ES 1.0 Chromium)',
    readPixelsNoise: true
  },

  audio: {
    enabled: true,
    noise: 0.0001,
    sampleRate: 48000,
    channelCount: 2
  },

  battery: {
    enabled: true,
    charging: true,
    level: 1,
    chargingTime: 0,
    dischargingTime: Infinity
  },

  hardware: {
    enabled: true,
    cores: 8,
    memory: 8
  },

  screen: {
    enabled: false,
    width: 1920,
    height: 1080,
    availWidth: 1920,
    availHeight: 1040,
    colorDepth: 24,
    pixelDepth: 24,
    pixelRatio: 1
  },

  dns: {
    enabled: true,
    activeProviderIndex: 0,
    providers: DOH_PROVIDERS,
    autoRotate: true,
    rotateIntervalMinutes: 5,
    lastRotatedAt: null,
    lastResolvedTest: null
  },

  firewall: {
    enabled: true,
    mode: 'standard', // 'strict' | 'standard' | 'off'
    cosmeticEnabled: true,
    enabledLists: ['hagezi_pro', 'easyprivacy', 'urlhaus', 'phishing_army', 'easylist'],
    customFilterUrls: [],
    listStats: {},
    customBlockedDomains: [],
    customAllowedDomains: [],
    whitelistedSites: [],
    activeRuleCount: 0,
    lastUpdatedAt: null
  }
};

export function mergeConfig(base, incoming) {
  if (!incoming || typeof incoming !== 'object') return structuredClone(base);
  const out = structuredClone(base);
  for (const key of Object.keys(incoming)) {
    if (
      incoming[key] &&
      typeof incoming[key] === 'object' &&
      !Array.isArray(incoming[key]) &&
      out[key] &&
      typeof out[key] === 'object' &&
      !Array.isArray(out[key])
    ) {
      out[key] = mergeConfig(out[key], incoming[key]);
    } else if (incoming[key] !== undefined) {
      out[key] = incoming[key];
    }
  }
  return out;
}

export async function saveConfig(config) {
  await chrome.storage.local.set({ config });
}

export async function loadConfig() {
  const result = await chrome.storage.local.get('config');
  if (result && result.config) {
    return mergeConfig(DEFAULT_CONFIG, result.config);
  }
  return structuredClone(DEFAULT_CONFIG);
}
