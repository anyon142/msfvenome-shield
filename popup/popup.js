// popup.js - Instant Auto-Save ON/OFF Control Panel (Non-blocking)
document.addEventListener('DOMContentLoaded', () => {
  const el = {
    toggleEnabled: document.getElementById('toggle-enabled'),
    masterStatusText: document.getElementById('master-status-text'),
    toggleWebRTC: document.getElementById('toggle-webrtc'),
    toggleScreen: document.getElementById('toggle-screen'),
    toggleFirewall: document.getElementById('toggle-firewall'),
    selectFwMode: document.getElementById('select-fw-mode'),
    toggleAutoRotate: document.getElementById('toggle-autorotate'),
    selectProfile: document.getElementById('select-profile'),
    selectGeoPreset: document.getElementById('select-geo-preset'),
    selectTimezone: document.getElementById('select-timezone'),
    inputUA: document.getElementById('input-ua'),
    activeDohLabel: document.getElementById('active-doh-label'),
    firewallCountLabel: document.getElementById('firewall-count-label'),
    btnWhitelistSite: document.getElementById('btn-whitelist-site'),
    btnRandomize: document.getElementById('btn-randomize'),
    btnRotateDns: document.getElementById('btn-rotate-dns'),
    btnOptions: document.getElementById('btn-options'),
    saveStatus: document.getElementById('save-status'),
    fpToggles: document.querySelectorAll('.fp-toggle')
  };

  let meta = { profiles: [], geoPresets: [] };
  let currentHost = '';
  let saveTimer = null;

  function setStatus(text, color = '#64748b') {
    if (!el.saveStatus) return;
    el.saveStatus.textContent = text;
    el.saveStatus.style.color = color;
  }

  function renderMeta() {
    el.selectProfile.innerHTML = '';
    for (const p of meta.profiles || []) {
      const opt = document.createElement('option');
      opt.value = p.id;
      opt.textContent = p.label;
      el.selectProfile.appendChild(opt);
    }

    el.selectGeoPreset.innerHTML = '<option value="">Custom / Off</option>';
    (meta.geoPresets || []).forEach((g, idx) => {
      const opt = document.createElement('option');
      opt.value = String(idx);
      opt.textContent = g.label;
      el.selectGeoPreset.appendChild(opt);
    });
  }

  function updateWhitelistBtn(config) {
    if (!currentHost) {
      el.btnWhitelistSite.textContent = 'Whitelist: N/A on this tab';
      el.btnWhitelistSite.disabled = true;
      return;
    }
    const isWL = (config?.firewall?.whitelistedSites || []).includes(currentHost);
    el.btnWhitelistSite.textContent = isWL
      ? `✅ Whitelisted (${currentHost}) — Click to Re-enable`
      : `🛡️ Whitelist ${currentHost}`;
  }

  function renderConfig(config) {
    if (!config) return;
    const isOn = Boolean(config.enabled);
    el.toggleEnabled.checked = isOn;
    if (el.masterStatusText) {
      el.masterStatusText.textContent = isOn ? 'ON' : 'OFF';
      el.masterStatusText.style.color = isOn ? '#10b981' : '#94a3b8';
    }

    el.toggleWebRTC.checked = Boolean(config.webrtc?.enabled);
    el.toggleScreen.checked = Boolean(config.screen?.enabled);
    const fwMode = config.firewall?.mode || (config.firewall?.enabled ? 'standard' : 'off');
    el.selectFwMode.value = fwMode;
    el.toggleFirewall.checked = Boolean(config.firewall?.enabled && fwMode !== 'off');
    el.toggleAutoRotate.checked = Boolean(config.autoRotate?.enabled);

    if (config.activeProfileId) el.selectProfile.value = config.activeProfileId;
    el.inputUA.value = config.userAgent?.enabled ? (config.userAgent.customUA || '') : '';
    el.selectTimezone.value = config.timezone?.enabled ? (config.timezone.timezone || 'UTC') : '';

    el.fpToggles.forEach((toggle) => {
      toggle.checked = Boolean(config.fingerprint?.[toggle.dataset.type]);
    });

    const providers = config.dns?.providers || [];
    const idx = (config.dns?.activeProviderIndex || 0) % (providers.length || 1);
    const active = providers[idx];
    el.activeDohLabel.textContent = active ? active.name : 'Cloudflare';
    el.firewallCountLabel.textContent = String(config.firewall?.activeRuleCount || 0);
    updateWhitelistBtn(config);
  }

  async function sendMsg(payload) {
    try {
      return await chrome.runtime.sendMessage(payload);
    } catch (err) {
      setStatus(`Error: ${err.message}`, '#fb7185');
      return null;
    }
  }

  async function autoSaveNow() {
    const fp = {};
    el.fpToggles.forEach((t) => { fp[t.dataset.type] = t.checked; });
    fp.webrtc = el.toggleWebRTC.checked;
    fp.screen = el.toggleScreen.checked;
    fp.enabled = Object.values(fp).some(Boolean);

    const uaVal = el.inputUA.value.trim();
    const tzVal = el.selectTimezone.value;

    const fwMode = el.selectFwMode.value;
    const fwEnabled = el.toggleFirewall.checked && fwMode !== 'off';

    const patch = {
      enabled: el.toggleEnabled.checked,
      autoRotate: { enabled: el.toggleAutoRotate.checked },
      fingerprint: fp,
      webrtc: { enabled: el.toggleWebRTC.checked },
      screen: { enabled: el.toggleScreen.checked },
      firewall: { enabled: fwEnabled, mode: fwMode },
      userAgent: { enabled: uaVal !== '', customUA: uaVal },
      timezone: { enabled: tzVal !== '', timezone: tzVal || 'UTC' }
    };

    setStatus('Saving...', '#38bdf8');
    const res = await sendMsg({ type: 'UPDATE_CONFIG', config: patch });
    if (res?.config) {
      renderConfig(res.config);
      setStatus('Saved automatically ✓', '#10b981');
      setTimeout(() => setStatus('Auto-save enabled • MSFVenome Shield v2.0'), 1200);
    }
  }

  function scheduleAutoSave() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(autoSaveNow, 250);
  }

  // Attach ALL listeners immediately so UI never freezes
  el.toggleEnabled.addEventListener('change', autoSaveNow);
  el.toggleWebRTC.addEventListener('change', autoSaveNow);
  el.toggleScreen.addEventListener('change', autoSaveNow);
  el.toggleFirewall.addEventListener('change', () => {
    if (el.toggleFirewall.checked && el.selectFwMode.value === 'off') {
      el.selectFwMode.value = 'standard';
    } else if (!el.toggleFirewall.checked) {
      el.selectFwMode.value = 'off';
    }
    autoSaveNow();
  });
  el.selectFwMode.addEventListener('change', () => {
    el.toggleFirewall.checked = el.selectFwMode.value !== 'off';
    autoSaveNow();
  });
  el.toggleAutoRotate.addEventListener('change', autoSaveNow);
  el.selectTimezone.addEventListener('change', autoSaveNow);
  el.fpToggles.forEach((t) => t.addEventListener('change', autoSaveNow));
  el.inputUA.addEventListener('input', scheduleAutoSave);

  el.selectProfile.addEventListener('change', async () => {
    setStatus('Applying profile...', '#38bdf8');
    const res = await sendMsg({ type: 'APPLY_PROFILE', profileId: el.selectProfile.value });
    if (res?.config) {
      renderConfig(res.config);
      setStatus('Profile applied ✓', '#10b981');
    }
  });

  el.selectGeoPreset.addEventListener('change', async () => {
    const idx = el.selectGeoPreset.value;
    if (idx === '') {
      const res = await sendMsg({ type: 'UPDATE_CONFIG', config: { geolocation: { enabled: false } } });
      if (res?.config) renderConfig(res.config);
      return;
    }
    const preset = meta.geoPresets?.[Number(idx)];
    if (preset) {
      const res = await sendMsg({
        type: 'UPDATE_CONFIG',
        config: {
          geolocation: { enabled: true, latitude: preset.lat, longitude: preset.lon, accuracy: 50 },
          timezone: { enabled: true, timezone: preset.tz }
        }
      });
      if (res?.config) renderConfig(res.config);
    }
  });

  el.btnWhitelistSite.addEventListener('click', async () => {
    if (!currentHost) return;
    const res = await sendMsg({ type: 'TOGGLE_SITE_WHITELIST', hostname: currentHost });
    if (res?.config) renderConfig(res.config);
  });

  el.btnRandomize.addEventListener('click', async () => {
    setStatus('Randomizing...', '#38bdf8');
    const res = await sendMsg({ type: 'RANDOMIZE_PROFILE' });
    if (res?.config) {
      renderConfig(res.config);
      setStatus('New identity active ✓', '#10b981');
    }
  });

  el.btnRotateDns.addEventListener('click', async () => {
    const res = await sendMsg({ type: 'ROTATE_DNS' });
    if (res?.config) {
      renderConfig(res.config);
      setStatus('DoH rotated ✓', '#10b981');
    }
  });

  el.btnOptions.addEventListener('click', () => chrome.runtime.openOptionsPage());

  // Load initial state asynchronously without blocking listeners
  (async () => {
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (tab?.url && tab.url.startsWith('http')) {
        currentHost = new URL(tab.url).hostname.toLowerCase();
      }
    } catch (_) {}

    const [metaRes, cfgRes] = await Promise.all([
      sendMsg({ type: 'GET_META' }),
      sendMsg({ type: 'GET_CONFIG' })
    ]);
    if (metaRes && !metaRes.error) {
      meta = metaRes;
      renderMeta();
    }
    if (cfgRes?.config) {
      renderConfig(cfgRes.config);
    }
  })();
});
