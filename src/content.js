// Isolated-world content script: bridges config -> MAIN world + safe cosmetic ad hiding
(function () {
  const EVENT_NAME = '__shieldfp_config__';
  const COSMETIC_STYLE_ID = '__shieldfp_cosmetic_css__';
  const STANDARD_COSMETIC_CSS = `
    .adsbygoogle, ins.adsbygoogle, [id^="google_ads_iframe"], [id^="div-gpt-ad"],
    .ad-banner, .ad-container, .sponsored-ad, [data-ad-slot], [data-testid="ad-container"] {
      display: none !important;
      visibility: hidden !important;
    }
  `;

  const STRICT_COSMETIC_CSS = STANDARD_COSMETIC_CSS + `
    [class*="cookie-banner"], [id*="cookie-banner"], [class*="cookie-consent"],
    [id*="cookie-consent"], .fb-like, .twitter-share-button, .addthis_toolbox {
      display: none !important;
      visibility: hidden !important;
    }
  `;

  function applyCosmetic(config) {
    try {
      const host = location.hostname.toLowerCase();
      const whitelisted = (config?.firewall?.whitelistedSites || []).includes(host);
      const fwMode = config?.firewall?.mode || (config?.firewall?.enabled ? 'standard' : 'off');
      const shouldHide = Boolean(config?.enabled && config?.firewall?.enabled && fwMode !== 'off' && config?.firewall?.cosmeticEnabled && !whitelisted);
      let styleEl = document.getElementById(COSMETIC_STYLE_ID);

      if (shouldHide) {
        const css = fwMode === 'strict' ? STRICT_COSMETIC_CSS : STANDARD_COSMETIC_CSS;
        if (!styleEl) {
          styleEl = document.createElement('style');
          styleEl.id = COSMETIC_STYLE_ID;
          styleEl.textContent = css;
          (document.head || document.documentElement)?.appendChild(styleEl);
        } else if (styleEl.textContent !== css) {
          styleEl.textContent = css;
        }
      } else if (!shouldHide && styleEl) {
        styleEl.remove();
      }
    } catch (_) {}
  }

  function pushConfigToMain(config) {
    if (!config) return;
    try {
      window.dispatchEvent(new CustomEvent(EVENT_NAME, { detail: JSON.stringify(config) }));
      applyCosmetic(config);
    } catch (_) {}
  }

  chrome.storage.local.get('config', (res) => {
    if (res && res.config) {
      pushConfigToMain(res.config);
    }
  });

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === 'local' && changes.config?.newValue) {
      pushConfigToMain(changes.config.newValue);
    }
  });

  chrome.runtime.onMessage.addListener((msg) => {
    if (msg && msg.type === 'CONFIG_UPDATED' && msg.config) {
      pushConfigToMain(msg.config);
    }
  });
})();
