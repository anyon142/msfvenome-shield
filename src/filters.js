// Categorized Filter Lists & MV3 DeclarativeNetRequest Firewall Engine

export const FILTER_CATEGORIES = [
  {
    id: 'dns_ads',
    name: 'DNS / HOSTS / GENERAL ADS',
    lists: [
      { id: 'hagezi_multi_pro', name: 'HaGeZi Multi PRO', url: 'https://cdn.jsdelivr.net/gh/hagezi/dns-blocklists@latest/domains/pro.txt' },
      { id: 'hagezi_multi_pro_plus', name: 'HaGeZi Multi PRO++', url: 'https://cdn.jsdelivr.net/gh/hagezi/dns-blocklists@latest/domains/pro.plus.txt' },
      { id: 'hagezi_ultimate', name: 'HaGeZi Ultimate', url: 'https://cdn.jsdelivr.net/gh/hagezi/dns-blocklists@latest/domains/ultimate.txt' },
      { id: 'hagezi_light', name: 'HaGeZi Light', url: 'https://cdn.jsdelivr.net/gh/hagezi/dns-blocklists@latest/domains/light.txt' },
      { id: 'hagezi_normal', name: 'HaGeZi Normal', url: 'https://cdn.jsdelivr.net/gh/hagezi/dns-blocklists@latest/domains/multi.txt' },
      { id: 'hagezi_pro', name: 'HaGeZi Pro', url: 'https://cdn.jsdelivr.net/gh/hagezi/dns-blocklists@latest/domains/pro.txt' },
      { id: 'oisd_big', name: 'OISD Big', url: 'https://big.oisd.nl/domainswild' },
      { id: 'oisd_small', name: 'OISD Small', url: 'https://small.oisd.nl/domainswild' },
      { id: '1hosts_lite', name: '1Hosts Lite', url: 'https://badmojr.github.io/1Hosts/Lite/domains.txt' },
      { id: '1hosts_pro', name: '1Hosts Pro', url: 'https://badmojr.github.io/1Hosts/Pro/domains.txt' },
      { id: '1hosts_xtra', name: '1Hosts Xtra', url: 'https://badmojr.github.io/1Hosts/Xtra/domains.txt' },
      { id: 'stevenblack', name: 'StevenBlack Unified Hosts', url: 'https://raw.githubusercontent.com/StevenBlack/hosts/master/hosts' },
      { id: 'adguard_dns', name: 'AdGuard DNS Filter', url: 'https://adguardteam.github.io/AdGuardSDNSFilter/Filters/filter.txt' },
      { id: 'adaway', name: 'AdAway Default Blocklist', url: 'https://adaway.org/hosts.txt' },
      { id: 'goodbyeads', name: 'GoodbyeAds', url: 'https://raw.githubusercontent.com/jerryn70/GoodbyeAds/master/Hosts/GoodbyeAds.txt' },
      { id: 'peter_lowe', name: "Peter Lowe's Ad & Tracking List", url: 'https://pgl.yoyo.org/adservers/serverlist.php?hostformat=hosts&showintro=0&mimetype=plaintext' },
      { id: 'energized', name: 'Energized Protection', url: 'https://block.energized.pro/basic/formats/domains.txt' },
      { id: 'nextdns_ads', name: 'NextDNS Ads & Trackers Blocklist', url: 'https://raw.githubusercontent.com/nextdns/metadata/master/parentalcontrol/ads-and-trackers.txt' },
      { id: 'yoyo_hosts', name: 'Yoyo.org Hosts', url: 'https://pgl.yoyo.org/adservers/serverlist.php?hostformat=nohtml&showintro=0&mimetype=plaintext' },
      { id: 'kadhosts', name: 'KADhosts', url: 'https://raw.githubusercontent.com/FiltersHeroes/KADhosts/master/KADhosts.txt' }
    ]
  },
  {
    id: 'privacy_trackers',
    name: 'PRIVACY / TRACKERS',
    lists: [
      { id: 'easyprivacy', name: 'EasyPrivacy', url: 'https://easylist.to/easylist/easyprivacy.txt' },
      { id: 'adguard_tracking', name: 'AdGuard Tracking Protection', url: 'https://filters.adtidy.org/extension/chromium/filters/3.txt' },
      { id: 'fanboy_tracking', name: 'Fanboy Enhanced Tracking List', url: 'https://secure.fanboy.co.nz/enhancedstats.txt' },
      { id: 'legit_url_shortener', name: 'Actually Legitimate URL Shortener Tool', url: 'https://raw.githubusercontent.com/DandelionSprout/adfilt/master/LegitimateURLShortener.txt' },
      { id: 'disconnect_tracking', name: 'Disconnect Tracking Protection', url: 'https://s3.amazonaws.com/lists.disconnect.me/simple_tracking.txt' },
      { id: 'whotracksme', name: 'WhoTracks.me', url: 'https://raw.githubusercontent.com/ghostery/whotracks.me/master/whotracksme/data/assets/trackers.json' },
      { id: 'privacy_essentials', name: 'Privacy Essentials', url: 'https://staticcdn.duckduckgo.com/trackerblocking/v5/current/tds.json' },
      { id: 'trackers_list', name: 'Trackers List', url: 'https://blocklistproject.github.io/Lists/tracking.txt' },
      { id: 'windowsspyblocker', name: 'WindowsSpyBlocker', url: 'https://raw.githubusercontent.com/crazy-max/WindowsSpyBlocker/master/data/hosts/spy.txt' },
      { id: 'neustar_privacy', name: 'Neustar Privacy Lists', url: 'https://raw.githubusercontent.com/hagezi/dns-blocklists/main/domains/native.winoffice.txt' },
      { id: 'telemetry_blocklist', name: 'Telemetry Blocklist', url: 'https://raw.githubusercontent.com/hagezi/dns-blocklists/main/domains/native.windows.txt' },
      { id: 'analytics_blocklist', name: 'Analytics Blocklist', url: 'https://raw.githubusercontent.com/Perflyst/PiHoleBlocklist/master/android-tracking.txt' },
      { id: 'app_tracking', name: 'App Tracking Blocklist', url: 'https://raw.githubusercontent.com/hagezi/dns-blocklists/main/domains/native.apple.txt' },
      { id: 'mobile_tracking', name: 'Mobile Tracking Blocklist', url: 'https://raw.githubusercontent.com/hagezi/dns-blocklists/main/domains/native.xiaomi.txt' },
      { id: 'adguard_url_tracking', name: 'AdGuard URL Tracking', url: 'https://filters.adtidy.org/extension/chromium/filters/17.txt' }
    ]
  },
  {
    id: 'malware_threats',
    name: 'MALWARE / THREATS',
    lists: [
      { id: 'urlhaus', name: 'URLhaus', url: 'https://urlhaus.abuse.ch/downloads/hostfile/' },
      { id: 'threatfox', name: 'ThreatFox', url: 'https://threatfox.abuse.ch/downloads/hostfile/' },
      { id: 'malware_domain_list', name: 'Malware Domain List', url: 'https://www.malwaredomainlist.com/hostslist/hosts.txt' },
      { id: 'malwaredomains', name: 'MalwareDomains', url: 'https://mirror1.malwaredomains.com/files/justdomains' },
      { id: 'dshield', name: 'DShield', url: 'https://feeds.dshield.org/feeds/suspiciousdomains_High.txt' },
      { id: 'nocoin', name: 'NoCoin Filter List', url: 'https://raw.githubusercontent.com/hoshsadiq/adblock-nocoin-list/master/hosts.txt' },
      { id: 'spam404', name: 'Spam404', url: 'https://raw.githubusercontent.com/Spam404/lists/master/main-blacklist.txt' },
      { id: 'cert_polska', name: 'CERT Polska Warning List', url: 'https://hole.cert.pl/domains/domains.txt' },
      { id: 'hagezi_tif', name: 'HaGeZi TIF', url: 'https://cdn.jsdelivr.net/gh/hagezi/dns-blocklists@latest/domains/tif.txt' },
      { id: 'hagezi_tif_full', name: 'HaGeZi Threat Intelligence Feeds', url: 'https://cdn.jsdelivr.net/gh/hagezi/dns-blocklists@latest/domains/tif.txt' },
      { id: 'blp_malware', name: 'Block List Project Malware', url: 'https://blocklistproject.github.io/Lists/malware.txt' },
      { id: 'blp_ransomware', name: 'Block List Project Ransomware', url: 'https://blocklistproject.github.io/Lists/ransomware.txt' }
    ]
  },
  {
    id: 'phishing_scam',
    name: 'PHISHING / SCAM / FRAUD',
    lists: [
      { id: 'phishing_army', name: 'Phishing Army', url: 'https://phishing.army/download/phishing_army_blocklist.txt' },
      { id: 'openphish', name: 'OpenPhish', url: 'https://openphish.com/feed.txt' },
      { id: 'blp_phishing', name: 'Block List Project Phishing', url: 'https://blocklistproject.github.io/Lists/phishing.txt' },
      { id: 'blp_scam', name: 'Block List Project Scam', url: 'https://blocklistproject.github.io/Lists/scam.txt' },
      { id: 'blp_fraud', name: 'Block List Project Fraud', url: 'https://blocklistproject.github.io/Lists/fraud.txt' },
      { id: 'blp_abuse', name: 'Block List Project Abuse', url: 'https://blocklistproject.github.io/Lists/abuse.txt' }
    ]
  },
  {
    id: 'browser_ads',
    name: 'BROWSER ADS / ANNOYANCES',
    lists: [
      { id: 'easylist', name: 'EasyList', url: 'https://easylist.to/easylist/easylist.txt' },
      { id: 'easylist_cookie', name: 'EasyList Cookie', url: 'https://secure.fanboy.co.nz/fanboy-cookiemonster.txt' },
      { id: 'fanboy_annoyances', name: 'Fanboy Annoyances', url: 'https://easylist.to/easylist/fanboy-annoyance.txt' },
      { id: 'fanboy_social', name: 'Fanboy Social', url: 'https://easylist.to/easylist/fanboy-social.txt' },
      { id: 'adguard_annoyances', name: 'AdGuard Annoyances', url: 'https://filters.adtidy.org/extension/chromium/filters/14.txt' },
      { id: 'adguard_social', name: 'AdGuard Social Media', url: 'https://filters.adtidy.org/extension/chromium/filters/4.txt' },
      { id: 'ublock_filters', name: 'uBlock Filters', url: 'https://ublockorigin.github.io/uAssets/filters/filters.txt' },
      { id: 'ublock_privacy', name: 'uBlock Privacy', url: 'https://ublockorigin.github.io/uAssets/filters/privacy.txt' },
      { id: 'ublock_badware', name: 'uBlock Badware Risks', url: 'https://ublockorigin.github.io/uAssets/filters/badware.txt' },
      { id: 'ublock_annoyances', name: 'uBlock Annoyances', url: 'https://ublockorigin.github.io/uAssets/filters/annoyances.txt' },
      { id: 'adguard_mobile', name: 'AdGuard Mobile Ads', url: 'https://filters.adtidy.org/extension/chromium/filters/11.txt' },
      { id: 'easylist_social', name: 'EasyList Social', url: 'https://easylist.to/easylist/fanboy-social.txt' },
      { id: 'fanboy_antifb', name: 'Fanboy Anti-Facebook', url: 'https://www.fanboy.co.nz/fanboy-antifacebook.txt' }
    ]
  },
  {
    id: 'regional',
    name: 'REGIONAL FILTERS',
    lists: [
      { id: 'easylist_de', name: 'EasyList Germany', url: 'https://easylist.to/easylistgermany/easylistgermany.txt' },
      { id: 'easylist_it', name: 'EasyList Italy', url: 'https://easylist.to/easylistitaly/easylistitaly.txt' },
      { id: 'easylist_cn', name: 'EasyList China', url: 'https://easylist-downloads.adblockplus.org/easylistchina.txt' },
      { id: 'liste_fr', name: 'Liste FR', url: 'https://easylist-downloads.adblockplus.org/liste_fr.txt' },
      { id: 'adrules', name: 'AdRules', url: 'https://adrules.top/dns.txt' },
      { id: 'bigdargon', name: 'BigDargon Hosts', url: 'https://raw.githubusercontent.com/bigdargon/hostsVN/master/hosts' },
      { id: 'polish_filters', name: 'PolishFilters', url: 'https://raw.githubusercontent.com/MajkiIT/polish-ads-filter/master/polish-pihole-filters/hostfile.txt' }
    ]
  },
  {
    id: 'smart_tv_iot',
    name: 'SMART TV / IOT',
    lists: [
      { id: 'smart_tv', name: 'Smart-TV Blocklist', url: 'https://raw.githubusercontent.com/Perflyst/PiHoleBlocklist/master/SmartTV.txt' },
      { id: 'perflyst_tv', name: 'Perflyst Smart-TV', url: 'https://raw.githubusercontent.com/Perflyst/PiHoleBlocklist/master/SmartTV-AGH.txt' },
      { id: 'acr_tracking', name: 'ACR Tracking Lists', url: 'https://raw.githubusercontent.com/hagezi/dns-blocklists/main/domains/native.samsung.txt' },
      { id: 'samsung_tv', name: 'Samsung TV Blocklist', url: 'https://raw.githubusercontent.com/hagezi/dns-blocklists/main/domains/native.samsung.txt' },
      { id: 'lg_webos', name: 'LG WebOS Blocklist', url: 'https://raw.githubusercontent.com/hagezi/dns-blocklists/main/domains/native.lgwebos.txt' },
      { id: 'fire_tv', name: 'Amazon Fire TV Blocklist', url: 'https://raw.githubusercontent.com/Perflyst/PiHoleBlocklist/master/AmazonFireTV.txt' }
    ]
  },
  {
    id: 'social_media',
    name: 'SOCIAL MEDIA',
    lists: [
      { id: 'blp_tiktok', name: 'Block List Project TikTok', url: 'https://blocklistproject.github.io/Lists/tiktok.txt' },
      { id: 'blp_facebook', name: 'Block List Project Facebook', url: 'https://blocklistproject.github.io/Lists/facebook.txt' },
      { id: 'blp_instagram', name: 'Block List Project Instagram', url: 'https://blocklistproject.github.io/Lists/instagram.txt' },
      { id: 'blp_pinterest', name: 'Block List Project Pinterest', url: 'https://blocklistproject.github.io/Lists/pinterest.txt' },
      { id: 'sm_fanboy_social', name: 'Fanboy Social', url: 'https://easylist.to/easylist/fanboy-social.txt' },
      { id: 'sm_fanboy_antifb', name: 'Fanboy Anti-Facebook', url: 'https://www.fanboy.co.nz/fanboy-antifacebook.txt' }
    ]
  },
  {
    id: 'blp_additional',
    name: 'ADDITIONAL BLOCKLIST PROJECT',
    lists: [
      { id: 'blp_ads', name: 'Block List Project Ads', url: 'https://blocklistproject.github.io/Lists/ads.txt' },
      { id: 'blp_tracking', name: 'Block List Project Tracking', url: 'https://blocklistproject.github.io/Lists/tracking.txt' },
      { id: 'blp_redirect', name: 'Block List Project Redirect', url: 'https://blocklistproject.github.io/Lists/redirect.txt' },
      { id: 'blp_crypto', name: 'Block List Project Crypto', url: 'https://blocklistproject.github.io/Lists/crypto.txt' },
      { id: 'blp_smarttv', name: 'Block List Project SmartTV', url: 'https://blocklistproject.github.io/Lists/smart-tv.txt' },
      { id: 'blp_ransomware_add', name: 'Block List Project Ransomware', url: 'https://blocklistproject.github.io/Lists/ransomware.txt' },
      { id: 'blp_malware_add', name: 'Block List Project Malware', url: 'https://blocklistproject.github.io/Lists/malware.txt' },
      { id: 'blp_phishing_add', name: 'Block List Project Phishing', url: 'https://blocklistproject.github.io/Lists/phishing.txt' },
      { id: 'blp_scam_add', name: 'Block List Project Scam', url: 'https://blocklistproject.github.io/Lists/scam.txt' },
      { id: 'blp_fraud_add', name: 'Block List Project Fraud', url: 'https://blocklistproject.github.io/Lists/fraud.txt' },
      { id: 'blp_abuse_add', name: 'Block List Project Abuse', url: 'https://blocklistproject.github.io/Lists/abuse.txt' }
    ]
  }
];

export const CORE_FALLBACK_DOMAINS = [
  'doubleclick.net', 'googlesyndication.com', 'google-analytics.com', 'googletagmanager.com',
  'facebook.net', 'connect.facebook.net', 'analytics.tiktok.com', 'ads.twitter.com',
  'scorecardresearch.com', 'quantserve.com', 'hotjar.com', 'mixpanel.com',
  'segment.io', 'amplitude.com', 'sentry.io', 'bugsnag.com', 'fullstory.com',
  'mouseflow.com', 'crazyegg.com', 'taboola.com', 'outbrain.com', 'criteo.com',
  'adnxs.com', 'pubmatic.com', 'rubiconproject.com', 'openx.net', 'casalemedia.com',
  'demdex.net', 'omtrdc.net', 'chartbeat.com', 'newrelic.com', 'nr-data.net',
  'clarity.ms', 'coinhive.com', 'coin-hive.com', 'pagead2.googlesyndication.com',
  'adservice.google.com', 'ads.youtube.com', 'advertising.com', 'adroll.com'
];

export const CORE_URL_PATTERNS = [
  '*/pagead/*',
  '*/ads/adserver*',
  '*/adservice/*',
  '||google-analytics.com/analytics.js',
  '||googletagmanager.com/gtag/js*',
  '||connect.facebook.net/*/fbevents.js'
];

export const COSMETIC_AD_SELECTORS = [
  '.adsbygoogle',
  'ins.adsbygoogle',
  '[id^="google_ads_iframe"]',
  '[id^="div-gpt-ad"]',
  '.ad-banner',
  '.ad-container',
  '.sponsored-ad',
  '[data-ad-slot]',
  '[data-testid="ad-container"]'
];

const DOMAIN_REGEX = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/i;

export function parseDomainsFromListText(text, maxCount = 5000) {
  const domains = new Set();
  const urlPatterns = new Set();
  if (!text) return { domains: [], urlPatterns: [] };
  const lines = text.split(/\r?\n/);

  for (let i = 0; i < lines.length && domains.size < maxCount; i++) {
    let line = lines[i].trim();
    if (!line || line.startsWith('#') || line.startsWith('!') || line.startsWith('[')) continue;
    // Skip cosmetic rules or exception rules for DNR
    if (line.includes('##') || line.includes('#@#') || line.startsWith('@@')) continue;

    // AdBlock style ||domain.com^ or ||domain.com/path
    if (line.startsWith('||')) {
      const m = line.match(/^\|\|([a-z0-9.-]+)\^?(?:\$|\/|$)/i);
      if (m && DOMAIN_REGEX.test(m[1])) {
        domains.add(m[1].toLowerCase());
      } else if (line.length < 120 && !line.includes('$') && urlPatterns.size < 300) {
        const cleanPat = line.replace(/\^/g, '');
        if (/^[\x20-\x7E]+$/.test(cleanPat)) urlPatterns.add(cleanPat);
      }
      continue;
    }

    // Hosts style: 0.0.0.0 domain.com or 127.0.0.1 domain.com
    const parts = line.split(/\s+/);
    let candidate = parts.length >= 2 && (parts[0] === '0.0.0.0' || parts[0] === '127.0.0.1')
      ? parts[1]
      : parts[0];

    candidate = candidate.replace(/^\*\./, '').toLowerCase();
    if (
      candidate &&
      candidate !== 'localhost' &&
      candidate !== 'localhost.localdomain' &&
      DOMAIN_REGEX.test(candidate)
    ) {
      domains.add(candidate);
    }
  }
  return { domains: Array.from(domains), urlPatterns: Array.from(urlPatterns) };
}

export function getAllFilterListsFlat() {
  const out = [];
  for (const cat of FILTER_CATEGORIES) {
    for (const item of cat.lists) {
      out.push({ ...item, categoryId: cat.id, categoryName: cat.name });
    }
  }
  return out;
}

export async function fetchAndBuildBlockedDomains(enabledListIds, customBlocked = [], customFilterUrls = [], maxTotal = 25000) {
  const allLists = getAllFilterListsFlat();
  const selected = [
    ...allLists.filter((l) => enabledListIds.includes(l.id)),
    ...(customFilterUrls || []).filter((c) => c && c.enabled && c.url)
  ];

  const combinedDomains = new Set();
  const combinedPatterns = new Set(CORE_URL_PATTERNS);
  const listStats = {};

  for (const d of customBlocked) {
    const clean = String(d || '').trim().toLowerCase();
    if (DOMAIN_REGEX.test(clean)) combinedDomains.add(clean);
  }

  for (const d of CORE_FALLBACK_DOMAINS) {
    if (DOMAIN_REGEX.test(d)) combinedDomains.add(d);
  }

  const perListCap = Math.max(500, Math.floor(maxTotal / Math.max(1, selected.length)));

  await Promise.all(
    selected.map(async (list) => {
      try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 10000);
        const res = await fetch(list.url, { signal: controller.signal });
        clearTimeout(timer);
        if (!res.ok) {
          listStats[list.id] = { count: 0, ok: false, error: `HTTP ${res.status}`, updatedAt: new Date().toISOString() };
          return;
        }
        const text = await res.text();
        const { domains, urlPatterns } = parseDomainsFromListText(text, perListCap);
        for (const d of domains) {
          if (combinedDomains.size < maxTotal) combinedDomains.add(d);
        }
        for (const p of urlPatterns) {
          if (combinedPatterns.size < 400) combinedPatterns.add(p);
        }
        listStats[list.id] = {
          count: domains.length + urlPatterns.length,
          ok: true,
          error: null,
          updatedAt: new Date().toISOString()
        };
      } catch (err) {
        listStats[list.id] = {
          count: 0,
          ok: false,
          error: err.name === 'AbortError' ? 'Timeout' : (err.message || 'Fetch error'),
          updatedAt: new Date().toISOString()
        };
      }
    })
  );

  return {
    domains: Array.from(combinedDomains).slice(0, maxTotal),
    urlPatterns: Array.from(combinedPatterns).slice(0, 400),
    listStats
  };
}
