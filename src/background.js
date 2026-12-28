// Background Service Worker (MV3) - ShieldFP Pro
import {
  DEFAULT_CONFIG,
  IDENTITY_PROFILES,
  GEO_PRESETS,
  CHROME_VERSIONS,
  FIREFOX_VERSIONS,
  buildProfileUA,
  loadConfig,
  saveConfig,
  mergeConfig
} from './config.js';
import { DoHManager } from './dns.js';
import {
  FILTER_CATEGORIES,
  fetchAndBuildBlockedDomains,
  CORE_FALLBACK_DOMAINS,
  CORE_URL_PATTERNS
} from './filters.js';

const DNR_RULE_ID_HEADERS = 1001;
const DNR_RULE_ID_STRICT_TRACKING = 1002;
const FIREWALL_RULE_START_ID = 10000;
const ALARM_DNS_ROTATE = 'shieldfp_dns_rotate';
const ALARM_IDENTITY_ROTATE = 'shieldfp_identity_rotate';

let currentConfig = structuredClone(DEFAULT_CONFIG);
let dohManager = null;
let initPromise = null;
let firewallLock = Promise.resolve();

function init(isStartup = false) {
  if (!initPromise) {
    initPromise = (async () => {
      currentConfig = await loadConfig();
      dohManager = new DoHManager(currentConfig, async (updated) => {
        currentConfig = updated;
        await saveConfig(currentConfig);
      });

      if (isStartup && currentConfig.enabled && currentConfig.autoRotate?.rotateOnStartup) {
        currentConfig = applyAutoRotation(currentConfig);
        await saveConfig(currentConfig);
      }

      await applyAllBackgroundRules();
      await applyFirewallRulesFromCache();
      setupAlarms();
      updateBadge();
    })();
  }
  return initPromise;
}

function updateBadge() {
  const active = Boolean(currentConfig.enabled);
  chrome.action.setBadgeText({ text: active ? 'ON' : 'OFF' });
  chrome.action.setBadgeBackgroundColor({ color: active ? '#10b981' : '#64748b' });
}

async function applyNetworkHeadersRule() {
  const removeIds = [DNR_RULE_ID_HEADERS];
  const addRules = [];

  if (currentConfig.enabled) {
    const requestHeaders = [];

    if (currentConfig.userAgent?.enabled && currentConfig.userAgent?.customUA) {
      requestHeaders.push({ header: 'User-Agent', operation: 'set', value: currentConfig.userAgent.customUA });

      if (currentConfig.userAgent.secPlatform) {
        requestHeaders.push({
          header: 'Sec-CH-UA-Platform',
          operation: 'set',
          value: currentConfig.userAgent.secPlatform
        });
      }

      if (currentConfig.userAgent.secChUa) {
        requestHeaders.push({
          header: 'Sec-CH-UA',
          operation: 'set',
          value: currentConfig.userAgent.secChUa
        });
      } else {
        const chromeMatch = currentConfig.userAgent.customUA.match(/Chrome\/(\d+)/);
        const chromeVer = chromeMatch ? chromeMatch[1] : '131';
        requestHeaders.push({
          header: 'Sec-CH-UA',
          operation: 'set',
          value: `"Google Chrome";v="${chromeVer}", "Chromium";v="${chromeVer}", "Not_A Brand";v="24"`
        });
      }

      if (Array.isArray(currentConfig.userAgent.languages) && currentConfig.userAgent.languages.length > 0) {
        const langs = currentConfig.userAgent.languages;
        const acceptLang = langs.length > 1 ? `${langs[0]},${langs[1]};q=0.9` : langs[0];
        requestHeaders.push({ header: 'Accept-Language', operation: 'set', value: acceptLang });
      }
    }

    if (currentConfig.headers?.dnt) {
      requestHeaders.push({ header: 'DNT', operation: 'set', value: '1' });
    }
    if (currentConfig.headers?.secGpc) {
      requestHeaders.push({ header: 'Sec-GPC', operation: 'set', value: '1' });
    }
    if (currentConfig.headers?.stripReferer) {
      requestHeaders.push({ header: 'Referer', operation: 'remove' });
    }
    if (currentConfig.headers?.stripEtag) {
      requestHeaders.push({ header: 'If-None-Match', operation: 'remove' });
    }

    if (requestHeaders.length > 0) {
      addRules.push({
        id: DNR_RULE_ID_HEADERS,
        priority: 1,
        action: { type: 'modifyHeaders', requestHeaders },
        condition: {
          urlFilter: '*',
          resourceTypes: ['main_frame', 'sub_frame', 'xmlhttprequest', 'script', 'image', 'stylesheet', 'font', 'other']
        }
      });
    }
  }

  try {
    await chrome.declarativeNetRequest.updateDynamicRules({ removeRuleIds: removeIds, addRules });
  } catch (err) {
    console.warn('ShieldFP DNR headers error:', err);
  }
}

async function applyWebRTCPolicy() {
  if (!chrome.privacy?.network?.webRTCIPHandlingPolicy) return;
  try {
    if (currentConfig.enabled && currentConfig.webrtc?.enabled) {
      await chrome.privacy.network.webRTCIPHandlingPolicy.set({
        value: currentConfig.webrtc.policy || 'default_public_interface_only'
      });
    } else {
      await chrome.privacy.network.webRTCIPHandlingPolicy.clear({});
    }
  } catch (err) {
    console.warn('ShieldFP WebRTC policy error:', err);
  }
}

async function applyFirewallDomains(blockedDomains = [], urlPatterns = []) {
  firewallLock = firewallLock.then(async () => {
    const existing = await chrome.declarativeNetRequest.getDynamicRules();
    const removeRuleIds = existing
      .filter((r) => r.id >= FIREWALL_RULE_START_ID || r.id === DNR_RULE_ID_STRICT_TRACKING)
      .map((r) => r.id);

    const addRules = [];
    const fwMode = currentConfig.firewall?.mode || (currentConfig.firewall?.enabled ? 'standard' : 'off');
    const isFwActive = Boolean(currentConfig.enabled && currentConfig.firewall?.enabled && fwMode !== 'off');

    if (isFwActive) {
      let id = FIREWALL_RULE_START_ID;

      // Whitelisted sites (allow all subresources initiated from these domains)
      const whitelisted = currentConfig.firewall.whitelistedSites || [];
      if (whitelisted.length > 0) {
        addRules.push({
          id: id++,
          priority: 50,
          action: { type: 'allowAllRequests' },
          condition: {
            requestDomains: whitelisted.slice(0, 200),
            resourceTypes: ['main_frame', 'sub_frame']
          }
        });
      }

      // Custom allowed domains
      const allowed = currentConfig.firewall.customAllowedDomains || [];
      if (allowed.length > 0) {
        addRules.push({
          id: id++,
          priority: 20,
          action: { type: 'allow' },
          condition: { requestDomains: allowed.slice(0, 200) }
        });
      }

      // Strict mode: aggressively block third-party ping/beacon/csp_report & tracking query params
      if (fwMode === 'strict') {
        addRules.push({
          id: DNR_RULE_ID_STRICT_TRACKING,
          priority: 5,
          action: { type: 'block' },
          condition: {
            domainType: 'thirdParty',
            resourceTypes: ['ping', 'csp_report']
          }
        });
      }

      // Block domains in batches of 100 per rule (up to 25,000 domains = 250 rules)
      const cleanBlocked = blockedDomains.filter(Boolean);
      const blockTypes = fwMode === 'strict'
        ? ['script', 'xmlhttprequest', 'image', 'sub_frame', 'ping', 'csp_report', 'other', 'websocket', 'stylesheet', 'font', 'media']
        : ['script', 'xmlhttprequest', 'image', 'sub_frame', 'ping', 'other', 'websocket', 'media'];

      for (let i = 0; i < cleanBlocked.length; i += 100) {
        const batch = cleanBlocked.slice(i, i + 100);
        addRules.push({
          id: id++,
          priority: 2,
          action: { type: 'block' },
          condition: {
            requestDomains: batch,
            resourceTypes: blockTypes
          }
        });
      }

      // URL pattern rules
      for (const pat of (urlPatterns || []).slice(0, 300)) {
        addRules.push({
          id: id++,
          priority: 2,
          action: { type: 'block' },
          condition: {
            urlFilter: pat,
            resourceTypes: ['script', 'xmlhttprequest', 'image', 'sub_frame', 'ping', 'other']
          }
        });
      }
    }

    try {
      await chrome.declarativeNetRequest.updateDynamicRules({ removeRuleIds, addRules });
      currentConfig.firewall.activeRuleCount = isFwActive ? (blockedDomains.length + (urlPatterns?.length || 0)) : 0;
      await saveConfig(currentConfig);
    } catch (err) {
      console.warn('ShieldFP Firewall DNR error:', err);
    }
  });
  return firewallLock;
}

async function applyFirewallRulesFromCache() {
  const cached = await chrome.storage.local.get(['firewallDomains', 'firewallPatterns']);
  const domains = Array.isArray(cached?.firewallDomains) && cached.firewallDomains.length > 0
    ? cached.firewallDomains
    : [...(currentConfig.firewall?.customBlockedDomains || []), ...CORE_FALLBACK_DOMAINS];
  const patterns = Array.isArray(cached?.firewallPatterns) && cached.firewallPatterns.length > 0
    ? cached.firewallPatterns
    : CORE_URL_PATTERNS;
  await applyFirewallDomains(domains, patterns);
}

async function refreshFirewallFromLists() {
  const enabledLists = currentConfig.firewall?.enabledLists || [];
  const customBlocked = currentConfig.firewall?.customBlockedDomains || [];
  const customUrls = currentConfig.firewall?.customFilterUrls || [];

  const { domains, urlPatterns, listStats } = await fetchAndBuildBlockedDomains(
    enabledLists,
    customBlocked,
    customUrls,
    25000
  );

  await chrome.storage.local.set({ firewallDomains: domains, firewallPatterns: urlPatterns });
  currentConfig.firewall.listStats = listStats;
  currentConfig.firewall.lastUpdatedAt = new Date().toISOString();
  await applyFirewallDomains(domains, urlPatterns);
  return domains.length + urlPatterns.length;
}

async function applyAllBackgroundRules() {
  await Promise.all([applyNetworkHeadersRule(), applyWebRTCPolicy()]);
}

function setupAlarms() {
  chrome.alarms.clear(ALARM_DNS_ROTATE, () => {
    if (currentConfig.enabled && currentConfig.dns?.enabled && currentConfig.dns?.autoRotate) {
      const mins = Math.max(1, Number(currentConfig.dns.rotateIntervalMinutes) || 5);
      chrome.alarms.create(ALARM_DNS_ROTATE, { periodInMinutes: mins });
    }
  });

  chrome.alarms.clear(ALARM_IDENTITY_ROTATE, () => {
    if (currentConfig.enabled && currentConfig.autoRotate?.enabled) {
      const mins = Math.max(1, Number(currentConfig.autoRotate.intervalMinutes) || 10);
      chrome.alarms.create(ALARM_IDENTITY_ROTATE, { periodInMinutes: mins });
    }
  });
}

function applyAutoRotation(cfg) {
  let next = structuredClone(cfg);
  const ar = next.autoRotate || {};

  if (ar.rotateProfile !== false) {
    const rnd = IDENTITY_PROFILES[Math.floor(Math.random() * IDENTITY_PROFILES.length)];
    const ua = buildProfileUA(rnd, null);
    const chromeMatch = ua.match(/Chrome\/(\d+)/);
    const chromeVer = chromeMatch ? chromeMatch[1] : '131';
    next = mergeConfig(next, {
      activeProfileId: rnd.id,
      userAgent: {
        enabled: true,
        customUA: ua,
        platform: rnd.platform,
        secPlatform: rnd.secPlatform,
        secChUa: `"Google Chrome";v="${chromeVer}", "Chromium";v="${chromeVer}", "Not_A Brand";v="24"`,
        languages: rnd.languages
      },
      webgl: {
        enabled: true,
        vendor: rnd.webglVendor,
        renderer: rnd.webglRenderer
      },
      screen: {
        enabled: true,
        width: rnd.screen.width,
        height: rnd.screen.height,
        availWidth: rnd.screen.width,
        availHeight: rnd.screen.height - 40,
        colorDepth: rnd.screen.colorDepth,
        pixelDepth: rnd.screen.colorDepth,
        pixelRatio: rnd.screen.pixelRatio
      },
      hardware: {
        enabled: true,
        cores: rnd.cores,
        memory: rnd.memory
      }
    });
  }

  if (ar.rotateSeed !== false) {
    next.seed = Math.floor(Math.random() * 9999999) + 1;
    next.battery = {
      ...next.battery,
      level: Number((0.65 + Math.random() * 0.35).toFixed(2)),
      charging: Math.random() > 0.4
    };
  }

  if (ar.rotateGeo) {
    const geo = GEO_PRESETS[Math.floor(Math.random() * GEO_PRESETS.length)];
    next.geolocation = { enabled: true, latitude: geo.lat, longitude: geo.lon, accuracy: 50 };
    next.timezone = { enabled: true, timezone: geo.tz };
  }

  if (ar.rotateDns && next.dns?.providers?.length) {
    next.dns.activeProviderIndex = ((next.dns.activeProviderIndex || 0) + 1) % next.dns.providers.length;
    next.dns.lastRotatedAt = new Date().toISOString();
  }

  next.autoRotate.lastAutoRotatedAt = new Date().toISOString();
  return next;
}

chrome.alarms.onAlarm.addListener(async (alarm) => {
  if (alarm.name === ALARM_DNS_ROTATE && dohManager) {
    dohManager.rotateProvider();
  } else if (alarm.name === ALARM_IDENTITY_ROTATE) {
    currentConfig = await loadConfig();
    if (currentConfig.enabled && currentConfig.autoRotate?.enabled) {
      currentConfig = applyAutoRotation(currentConfig);
      await saveConfig(currentConfig);
      await applyAllBackgroundRules();
      await broadcastConfigToTabs();
    }
  }
});

async function broadcastConfigToTabs() {
  try {
    const tabs = await chrome.tabs.query({});
    for (const tab of tabs) {
      if (tab.id) {
        chrome.tabs.sendMessage(tab.id, { type: 'CONFIG_UPDATED', config: currentConfig }).catch(() => {});
      }
    }
  } catch (_) {}
}

function applyCoherentProfile(profileId, rotateVersion = true) {
  const profile = IDENTITY_PROFILES.find((p) => p.id === profileId) || IDENTITY_PROFILES[0];
  const ua = buildProfileUA(profile, rotateVersion ? null : undefined);
  const chromeMatch = ua.match(/Chrome\/(\d+)/);
  const chromeVer = chromeMatch ? chromeMatch[1] : '131';

  return mergeConfig(currentConfig, {
    enabled: true,
    activeProfileId: profile.id,
    seed: Math.floor(Math.random() * 9999999) + 1,
    userAgent: {
      enabled: true,
      customUA: ua,
      platform: profile.platform,
      secPlatform: profile.secPlatform,
      secChUa: `"Google Chrome";v="${chromeVer}", "Chromium";v="${chromeVer}", "Not_A Brand";v="24"`,
      languages: profile.languages
    },
    webgl: {
      enabled: true,
      vendor: profile.webglVendor,
      renderer: profile.webglRenderer
    },
    screen: {
      enabled: true,
      width: profile.screen.width,
      height: profile.screen.height,
      availWidth: profile.screen.width,
      availHeight: profile.screen.height - 40,
      colorDepth: profile.screen.colorDepth,
      pixelDepth: profile.screen.colorDepth,
      pixelRatio: profile.screen.pixelRatio
    },
    hardware: {
      enabled: true,
      cores: profile.cores,
      memory: profile.memory
    },
    battery: {
      enabled: true,
      charging: true,
      level: 1
    }
  });
}

chrome.runtime.onInstalled.addListener(() => init(false));
chrome.runtime.onStartup.addListener(() => init(true));

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  (async () => {
    try {
      if (message.type === 'GET_META') {
        sendResponse({
          profiles: IDENTITY_PROFILES,
          geoPresets: GEO_PRESETS,
          filterCategories: FILTER_CATEGORIES,
          chromeVersions: CHROME_VERSIONS,
          firefoxVersions: FIREFOX_VERSIONS
        });
        return;
      }

      if (message.type === 'GET_CONFIG') {
        currentConfig = await loadConfig();
        sendResponse({ config: currentConfig });
        return;
      }

      if (!dohManager) {
        currentConfig = await loadConfig();
        dohManager = new DoHManager(currentConfig, async (updated) => {
          currentConfig = updated;
          await saveConfig(currentConfig);
        });
      }

      switch (message.type) {
        case 'UPDATE_CONFIG': {
          const fwChanged = Boolean(message.config?.firewall);
          currentConfig = mergeConfig(currentConfig, message.config);
          await saveConfig(currentConfig);
          dohManager.updateConfig(currentConfig);
          updateBadge();
          await applyAllBackgroundRules();
          if (fwChanged || message.config?.enabled !== undefined) {
            await applyFirewallRulesFromCache();
          }
          setupAlarms();
          await broadcastConfigToTabs();
          sendResponse({ success: true, config: currentConfig });
          break;
        }
        case 'TOGGLE_SITE_WHITELIST': {
          const host = String(message.hostname || '').toLowerCase();
          if (host) {
            const list = new Set(currentConfig.firewall?.whitelistedSites || []);
            if (list.has(host)) list.delete(host);
            else list.add(host);
            currentConfig.firewall.whitelistedSites = Array.from(list);
            await saveConfig(currentConfig);
            await applyFirewallRulesFromCache();
            await broadcastConfigToTabs();
          }
          sendResponse({ success: true, config: currentConfig });
          break;
        }
        case 'APPLY_PROFILE': {
          currentConfig = applyCoherentProfile(message.profileId, true);
          await saveConfig(currentConfig);
          updateBadge();
          await applyAllBackgroundRules();
          await broadcastConfigToTabs();
          sendResponse({ success: true, config: currentConfig });
          break;
        }
        case 'RANDOMIZE_PROFILE': {
          const rnd = IDENTITY_PROFILES[Math.floor(Math.random() * IDENTITY_PROFILES.length)];
          currentConfig = applyCoherentProfile(rnd.id, true);
          if (dohManager) {
            currentConfig.dns.activeProviderIndex = ((currentConfig.dns.activeProviderIndex || 0) + 1) % (currentConfig.dns.providers?.length || 1);
            currentConfig.dns.lastRotatedAt = new Date().toISOString();
          }
          await saveConfig(currentConfig);
          updateBadge();
          await applyAllBackgroundRules();
          await broadcastConfigToTabs();
          sendResponse({ success: true, config: currentConfig });
          break;
        }
        case 'REFRESH_FIREWALL': {
          const count = await refreshFirewallFromLists();
          sendResponse({ success: true, count, config: currentConfig });
          break;
        }
        case 'RESET_CONFIG': {
          currentConfig = structuredClone(DEFAULT_CONFIG);
          await saveConfig(currentConfig);
          dohManager.updateConfig(currentConfig);
          updateBadge();
          await applyAllBackgroundRules();
          await applyFirewallRulesFromCache();
          setupAlarms();
          await broadcastConfigToTabs();
          sendResponse({ success: true, config: currentConfig });
          break;
        }
        case 'ROTATE_DNS': {
          const provider = dohManager.rotateProvider();
          await saveConfig(currentConfig);
          sendResponse({ success: true, provider, config: currentConfig });
          break;
        }
        case 'TEST_DOH': {
          const result = await dohManager.testDoH(message.domain || 'example.com');
          currentConfig.dns.lastResolvedTest = result;
          await saveConfig(currentConfig);
          sendResponse({ success: result.ok, result, config: currentConfig });
          break;
        }
        default:
          sendResponse({ error: 'Unknown message type' });
      }
    } catch (err) {
      console.error('ShieldFP message handler error:', err);
      sendResponse({ error: err.message });
    }
  })();

  return true;
});

init();
