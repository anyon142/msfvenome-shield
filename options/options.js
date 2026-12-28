// options.js - Full Control Center
document.addEventListener('DOMContentLoaded', async () => {
  const el = {
    tabs: document.querySelectorAll('.tab-btn'),
    tabContents: document.querySelectorAll('.tab-content'),
    btnBack: document.getElementById('btn-back'),

    optEnabled: document.getElementById('opt-enabled'),
    optProfileSelect: document.getElementById('opt-profile-select'),
    btnApplyProfile: document.getElementById('btn-apply-profile'),
    optArEnabled: document.getElementById('opt-ar-enabled'),
    optArInterval: document.getElementById('opt-ar-interval'),
    optArStartup: document.getElementById('opt-ar-startup'),
    optArProfile: document.getElementById('opt-ar-profile'),
    optArSeed: document.getElementById('opt-ar-seed'),
    optArGeo: document.getElementById('opt-ar-geo'),
    optArDns: document.getElementById('opt-ar-dns'),
    optUaEnabled: document.getElementById('opt-ua-enabled'),
    optCustomUA: document.getElementById('opt-custom-ua'),
    optSecChUa: document.getElementById('opt-sec-ch-ua'),
    optPlatform: document.getElementById('opt-platform'),
    optSecPlatform: document.getElementById('opt-sec-platform'),
    optLanguages: document.getElementById('opt-languages'),
    optHdrDnt: document.getElementById('opt-hdr-dnt'),
    optHdrGpc: document.getElementById('opt-hdr-gpc'),
    optHdrReferer: document.getElementById('opt-hdr-referer'),
    optHdrEtag: document.getElementById('opt-hdr-etag'),

    optFPEnabled: document.getElementById('opt-fp-enabled'),
    fpOpts: document.querySelectorAll('.fp-opt'),
    optCanvasMode: document.getElementById('opt-canvas-mode'),
    optCanvasIntensity: document.getElementById('opt-canvas-intensity'),
    optSeed: document.getElementById('opt-seed'),
    optFontMode: document.getElementById('opt-font-mode'),
    optAudioNoise: document.getElementById('opt-audio-noise'),
    optNavTouch: document.getElementById('opt-nav-touch'),
    optAllowedFonts: document.getElementById('opt-allowed-fonts'),
    optNavPlugins: document.getElementById('opt-nav-plugins'),
    optNavVoices: document.getElementById('opt-nav-voices'),
    optNavPdf: document.getElementById('opt-nav-pdf'),
    optNavWebdriver: document.getElementById('opt-nav-webdriver'),
    optNavConn: document.getElementById('opt-nav-conn'),
    optNavHwApis: document.getElementById('opt-nav-hwapis'),

    optWebrtcEnabled: document.getElementById('opt-webrtc-enabled'),
    optWebrtcPolicy: document.getElementById('opt-webrtc-policy'),
    optWebrtcBlockJS: document.getElementById('opt-webrtc-blockjs'),

    optGeoEnabled: document.getElementById('opt-geo-enabled'),
    optGeoLat: document.getElementById('opt-geo-lat'),
    optGeoLon: document.getElementById('opt-geo-lon'),
    optGeoAcc: document.getElementById('opt-geo-acc'),
    optTZEnabled: document.getElementById('opt-tz-enabled'),
    optTZSelect: document.getElementById('opt-tz-select'),

    optWebGLSpoof: document.getElementById('opt-webgl-spoof'),
    optWebGLVendor: document.getElementById('opt-webgl-vendor'),
    optWebGLRenderer: document.getElementById('opt-webgl-renderer'),
    optWebGLVersion: document.getElementById('opt-webgl-version'),
    optWebGLGlsl: document.getElementById('opt-webgl-glsl'),
    optWebGLReadPixels: document.getElementById('opt-webgl-readpixels'),
    optScreenEnabled: document.getElementById('opt-screen-enabled'),
    optScreenW: document.getElementById('opt-screen-w'),
    optScreenH: document.getElementById('opt-screen-h'),
    optScreenAW: document.getElementById('opt-screen-aw'),
    optScreenAH: document.getElementById('opt-screen-ah'),
    optScreenDepth: document.getElementById('opt-screen-depth'),
    optScreenDPR: document.getElementById('opt-screen-dpr'),
    optHWCores: document.getElementById('opt-hw-cores'),
    optHWMem: document.getElementById('opt-hw-mem'),
    optBatteryLevel: document.getElementById('opt-battery-level'),

    optFwMode: document.getElementById('opt-fw-mode'),
    optFwCosmetic: document.getElementById('opt-fw-cosmetic'),
    fwRuleCount: document.getElementById('fw-rule-count'),
    fwStatusMsg: document.getElementById('fw-status-msg'),
    btnRefreshFirewall: document.getElementById('btn-refresh-firewall'),
    customUrlName: document.getElementById('custom-url-name'),
    customUrlInput: document.getElementById('custom-url-input'),
    btnAddCustomUrl: document.getElementById('btn-add-custom-url'),
    customUrlsList: document.getElementById('custom-urls-list'),
    optFwCustomBlock: document.getElementById('opt-fw-custom-block'),
    optFwCustomAllow: document.getElementById('opt-fw-custom-allow'),
    optFwWhitelisted: document.getElementById('opt-fw-whitelisted'),
    filterCategoriesContainer: document.getElementById('filter-categories-container'),

    optDNSEnabled: document.getElementById('opt-dns-enabled'),
    optDNSInterval: document.getElementById('opt-dns-interval'),
    btnTestDoh: document.getElementById('btn-test-doh'),
    btnRotateDoh: document.getElementById('btn-rotate-doh'),
    dohTestOutput: document.getElementById('doh-test-output'),

    btnReset: document.getElementById('btn-reset')
  };

  el.tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      el.tabs.forEach((t) => t.classList.remove('active'));
      el.tabContents.forEach((c) => c.classList.remove('active'));
      tab.classList.add('active');
      document.getElementById(`tab-${tab.dataset.tab}`).classList.add('active');
    });
  });

  el.btnBack.addEventListener('click', () => window.close());

  let meta = { profiles: [], filterCategories: [] };
  let customFilterUrls = [];

  function renderCustomUrls(listStats = {}) {
    el.customUrlsList.innerHTML = '';
    customFilterUrls.forEach((item, idx) => {
      const div = document.createElement('div');
      div.className = 'filter-item';
      div.style.justifyContent = 'space-between';

      const left = document.createElement('label');
      left.style.display = 'flex';
      left.style.alignItems = 'center';
      left.style.gap = '6px';
      left.style.cursor = 'pointer';

      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.checked = Boolean(item.enabled);
      cb.addEventListener('change', () => { item.enabled = cb.checked; });

      const stat = listStats[item.id];
      const badge = stat ? (stat.ok ? ` (${stat.count})` : ` (err)`) : '';
      const span = document.createElement('span');
      span.textContent = `${item.name}${badge}`;

      left.appendChild(cb);
      left.appendChild(span);

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'btn btn-sm btn-rose';
      delBtn.textContent = '×';
      delBtn.addEventListener('click', () => {
        customFilterUrls.splice(idx, 1);
        renderCustomUrls(listStats);
      });

      div.appendChild(left);
      div.appendChild(delBtn);
      el.customUrlsList.appendChild(div);
    });
  }

  function renderFilterCategories(enabledLists = [], listStats = {}) {
    el.filterCategoriesContainer.innerHTML = '';
    const enabledSet = new Set(enabledLists);

    for (const cat of meta.filterCategories || []) {
      const catDiv = document.createElement('div');
      catDiv.className = 'filter-category';

      const header = document.createElement('div');
      header.className = 'filter-category-header';
      header.innerHTML = `
        <h4>${cat.name} (${cat.lists.length})</h4>
        <div style="display:flex; gap:6px;">
          <button type="button" class="btn btn-sm btn-slate cat-select-all">Select All</button>
          <button type="button" class="btn btn-sm btn-slate cat-clear-all">Clear</button>
        </div>
      `;

      const grid = document.createElement('div');
      grid.className = 'filter-list-grid';

      for (const item of cat.lists) {
        const label = document.createElement('label');
        label.className = 'filter-item';
        const cb = document.createElement('input');
        cb.type = 'checkbox';
        cb.className = 'fw-list-cb';
        cb.value = item.id;
        cb.checked = enabledSet.has(item.id);
        const span = document.createElement('span');
        const st = listStats[item.id];
        const statusText = st ? (st.ok ? ` ✓ ${st.count}` : ` ✗ ${st.error || 'err'}`) : '';
        span.textContent = `${item.name}${statusText}`;
        if (st && !st.ok) span.style.color = '#fb7185';
        else if (st && st.ok) span.style.color = '#34d399';

        label.appendChild(cb);
        label.appendChild(span);
        grid.appendChild(label);
      }

      header.querySelector('.cat-select-all').addEventListener('click', () => {
        grid.querySelectorAll('.fw-list-cb').forEach((c) => { c.checked = true; });
      });
      header.querySelector('.cat-clear-all').addEventListener('click', () => {
        grid.querySelectorAll('.fw-list-cb').forEach((c) => { c.checked = false; });
      });

      catDiv.appendChild(header);
      catDiv.appendChild(grid);
      el.filterCategoriesContainer.appendChild(catDiv);
    }
  }

  function renderMeta() {
    el.optProfileSelect.innerHTML = '';
    for (const p of meta.profiles || []) {
      const opt = document.createElement('option');
      opt.value = p.id;
      opt.textContent = p.label;
      el.optProfileSelect.appendChild(opt);
    }
  }

  function render(config) {
    if (!config) return;
    el.optEnabled.checked = Boolean(config.enabled);
    if (config.activeProfileId) el.optProfileSelect.value = config.activeProfileId;

    el.optArEnabled.checked = Boolean(config.autoRotate?.enabled);
    el.optArInterval.value = config.autoRotate?.intervalMinutes || 10;
    el.optArStartup.checked = Boolean(config.autoRotate?.rotateOnStartup);
    el.optArProfile.checked = config.autoRotate?.rotateProfile !== false;
    el.optArSeed.checked = config.autoRotate?.rotateSeed !== false;
    el.optArGeo.checked = Boolean(config.autoRotate?.rotateGeo);
    el.optArDns.checked = config.autoRotate?.rotateDns !== false;

    el.optUaEnabled.checked = Boolean(config.userAgent?.enabled);
    el.optCustomUA.value = config.userAgent?.customUA || '';
    el.optSecChUa.value = config.userAgent?.secChUa || '';
    el.optPlatform.value = config.userAgent?.platform || '';
    el.optSecPlatform.value = config.userAgent?.secPlatform || '';
    el.optLanguages.value = (config.userAgent?.languages || ['en-US', 'en']).join(', ');
    el.optHdrDnt.checked = config.headers?.dnt !== false;
    el.optHdrGpc.checked = config.headers?.secGpc !== false;
    el.optHdrReferer.checked = Boolean(config.headers?.stripReferer);
    el.optHdrEtag.checked = Boolean(config.headers?.stripEtag);

    el.optFPEnabled.checked = Boolean(config.fingerprint?.enabled);
    el.fpOpts.forEach((opt) => { opt.checked = Boolean(config.fingerprint?.[opt.dataset.type]); });
    el.optCanvasMode.value = config.canvas?.mode || 'noise';
    el.optCanvasIntensity.value = config.canvas?.intensity || 1;
    el.optSeed.value = config.seed || 133742;
    el.optFontMode.value = config.fonts?.mode || 'noise';
    el.optAudioNoise.value = config.audio?.noise ?? 0.0001;
    el.optNavTouch.value = config.navigator?.maxTouchPoints ?? 0;
    el.optAllowedFonts.value = (config.fonts?.allowedFonts || []).join(', ');
    el.optNavPlugins.checked = config.navigator?.spoofPlugins !== false;
    el.optNavVoices.checked = config.navigator?.spoofVoices !== false;
    el.optNavPdf.checked = config.navigator?.pdfViewerEnabled !== false;
    el.optNavWebdriver.checked = Boolean(config.navigator?.webdriver);
    el.optNavConn.checked = config.navigator?.spoofConnection !== false;
    el.optNavHwApis.checked = config.navigator?.blockHardwareAPIs !== false;

    el.optWebrtcEnabled.checked = Boolean(config.webrtc?.enabled);
    el.optWebrtcPolicy.value = config.webrtc?.policy || 'default_public_interface_only';
    el.optWebrtcBlockJS.checked = Boolean(config.webrtc?.blockJS);

    el.optGeoEnabled.checked = Boolean(config.geolocation?.enabled);
    el.optGeoLat.value = config.geolocation?.latitude ?? '';
    el.optGeoLon.value = config.geolocation?.longitude ?? '';
    el.optGeoAcc.value = config.geolocation?.accuracy ?? 50;
    el.optTZEnabled.checked = Boolean(config.timezone?.enabled);
    el.optTZSelect.value = config.timezone?.timezone || 'UTC';

    el.optWebGLSpoof.checked = Boolean(config.webgl?.enabled);
    el.optWebGLVendor.value = config.webgl?.vendor || '';
    el.optWebGLRenderer.value = config.webgl?.renderer || '';
    el.optWebGLVersion.value = config.webgl?.version || 'WebGL 1.0 (OpenGL ES 2.0 Chromium)';
    el.optWebGLGlsl.value = config.webgl?.shadingLanguageVersion || 'WebGL GLSL ES 1.0 (OpenGL ES GLSL ES 1.0 Chromium)';
    el.optWebGLReadPixels.checked = config.webgl?.readPixelsNoise !== false;

    el.optScreenEnabled.checked = Boolean(config.screen?.enabled);
    el.optScreenW.value = config.screen?.width || 1920;
    el.optScreenH.value = config.screen?.height || 1080;
    el.optScreenAW.value = config.screen?.availWidth || 1920;
    el.optScreenAH.value = config.screen?.availHeight || 1040;
    el.optScreenDepth.value = config.screen?.colorDepth || 24;
    el.optScreenDPR.value = config.screen?.pixelRatio || 1;
    el.optHWCores.value = config.hardware?.cores || 8;
    el.optHWMem.value = config.hardware?.memory || 8;
    el.optBatteryLevel.value = config.battery?.level ?? 1;

    const fwMode = config.firewall?.mode || (config.firewall?.enabled ? 'standard' : 'off');
    el.optFwMode.value = fwMode;
    el.optFwCosmetic.checked = config.firewall?.cosmeticEnabled !== false;
    el.fwRuleCount.textContent = String(config.firewall?.activeRuleCount || 0);
    el.optFwCustomBlock.value = (config.firewall?.customBlockedDomains || []).join('\n');
    el.optFwCustomAllow.value = (config.firewall?.customAllowedDomains || []).join('\n');
    el.optFwWhitelisted.value = (config.firewall?.whitelistedSites || []).join('\n');
    customFilterUrls = structuredClone(config.firewall?.customFilterUrls || []);
    renderCustomUrls(config.firewall?.listStats || {});
    if (config.firewall?.lastUpdatedAt) {
      el.fwStatusMsg.textContent = `Last updated: ${new Date(config.firewall.lastUpdatedAt).toLocaleString()}`;
    }
    renderFilterCategories(config.firewall?.enabledLists || [], config.firewall?.listStats || {});

    el.optDNSEnabled.checked = Boolean(config.dns?.enabled);
    el.optDNSInterval.value = config.dns?.rotateIntervalMinutes || 5;
    if (config.dns?.lastResolvedTest) {
      el.dohTestOutput.textContent = JSON.stringify(config.dns.lastResolvedTest, null, 2);
    }
  }

  async function collectAndSave() {
    const fp = { enabled: el.optFPEnabled.checked };
    el.fpOpts.forEach((opt) => { fp[opt.dataset.type] = opt.checked; });
    fp.webrtc = el.optWebrtcEnabled.checked;
    fp.screen = el.optScreenEnabled.checked;

    const enabledLists = Array.from(document.querySelectorAll('.fw-list-cb:checked')).map((c) => c.value);

    const fwMode = el.optFwMode.value;
    const patch = {
      enabled: el.optEnabled.checked,
      seed: parseInt(el.optSeed.value, 10) || 133742,
      autoRotate: {
        enabled: el.optArEnabled.checked,
        intervalMinutes: Math.max(1, parseInt(el.optArInterval.value, 10) || 10),
        rotateOnStartup: el.optArStartup.checked,
        rotateProfile: el.optArProfile.checked,
        rotateSeed: el.optArSeed.checked,
        rotateGeo: el.optArGeo.checked,
        rotateDns: el.optArDns.checked
      },
      userAgent: {
        enabled: el.optUaEnabled.checked,
        customUA: el.optCustomUA.value.trim(),
        secChUa: el.optSecChUa.value.trim(),
        platform: el.optPlatform.value.trim(),
        secPlatform: el.optSecPlatform.value.trim(),
        languages: el.optLanguages.value.split(',').map((s) => s.trim()).filter(Boolean)
      },
      headers: {
        dnt: el.optHdrDnt.checked,
        secGpc: el.optHdrGpc.checked,
        stripReferer: el.optHdrReferer.checked,
        stripEtag: el.optHdrEtag.checked
      },
      fingerprint: fp,
      canvas: {
        mode: el.optCanvasMode.value,
        intensity: parseInt(el.optCanvasIntensity.value, 10) || 1
      },
      fonts: {
        enabled: fp.font && el.optFontMode.value !== 'off',
        mode: el.optFontMode.value,
        allowedFonts: el.optAllowedFonts.value.split(',').map((s) => s.trim()).filter(Boolean)
      },
      audio: {
        enabled: fp.audio,
        noise: parseFloat(el.optAudioNoise.value) || 0.0001
      },
      navigator: {
        maxTouchPoints: parseInt(el.optNavTouch.value, 10) || 0,
        spoofPlugins: el.optNavPlugins.checked,
        spoofVoices: el.optNavVoices.checked,
        pdfViewerEnabled: el.optNavPdf.checked,
        webdriver: el.optNavWebdriver.checked,
        spoofConnection: el.optNavConn.checked,
        blockHardwareAPIs: el.optNavHwApis.checked
      },
      webrtc: {
        enabled: el.optWebrtcEnabled.checked,
        policy: el.optWebrtcPolicy.value,
        blockJS: el.optWebrtcBlockJS.checked,
        spoofMediaDevices: el.optWebrtcBlockJS.checked
      },
      geolocation: {
        enabled: el.optGeoEnabled.checked,
        latitude: parseFloat(el.optGeoLat.value) || 0,
        longitude: parseFloat(el.optGeoLon.value) || 0,
        accuracy: parseInt(el.optGeoAcc.value, 10) || 50
      },
      timezone: {
        enabled: el.optTZEnabled.checked,
        timezone: el.optTZSelect.value
      },
      webgl: {
        enabled: el.optWebGLSpoof.checked,
        vendor: el.optWebGLVendor.value.trim(),
        renderer: el.optWebGLRenderer.value.trim(),
        version: el.optWebGLVersion.value.trim(),
        shadingLanguageVersion: el.optWebGLGlsl.value.trim(),
        readPixelsNoise: el.optWebGLReadPixels.checked
      },
      screen: {
        enabled: el.optScreenEnabled.checked,
        width: parseInt(el.optScreenW.value, 10) || 1920,
        height: parseInt(el.optScreenH.value, 10) || 1080,
        availWidth: parseInt(el.optScreenAW.value, 10) || 1920,
        availHeight: parseInt(el.optScreenAH.value, 10) || 1040,
        colorDepth: parseInt(el.optScreenDepth.value, 10) || 24,
        pixelDepth: parseInt(el.optScreenDepth.value, 10) || 24,
        pixelRatio: parseFloat(el.optScreenDPR.value) || 1
      },
      hardware: {
        enabled: fp.hardware,
        cores: parseInt(el.optHWCores.value, 10) || 8,
        memory: parseInt(el.optHWMem.value, 10) || 8
      },
      battery: {
        enabled: fp.battery,
        level: parseFloat(el.optBatteryLevel.value) || 1
      },
      firewall: {
        enabled: fwMode !== 'off',
        mode: fwMode,
        cosmeticEnabled: el.optFwCosmetic.checked,
        enabledLists,
        customFilterUrls,
        customBlockedDomains: el.optFwCustomBlock.value.split(/\r?\n/).map((s) => s.trim()).filter(Boolean),
        customAllowedDomains: el.optFwCustomAllow.value.split(/\r?\n/).map((s) => s.trim()).filter(Boolean),
        whitelistedSites: el.optFwWhitelisted.value.split(/\r?\n/).map((s) => s.trim().toLowerCase()).filter(Boolean)
      },
      dns: {
        enabled: el.optDNSEnabled.checked,
        autoRotate: el.optDNSEnabled.checked,
        rotateIntervalMinutes: Math.max(1, parseInt(el.optDNSInterval.value, 10) || 5)
      }
    };

    const res = await chrome.runtime.sendMessage({ type: 'UPDATE_CONFIG', config: patch });
    if (res?.config) render(res.config);
    return res;
  }

  const [metaRes, cfgRes] = await Promise.all([
    chrome.runtime.sendMessage({ type: 'GET_META' }),
    chrome.runtime.sendMessage({ type: 'GET_CONFIG' })
  ]);
  if (metaRes) {
    meta = metaRes;
    renderMeta();
  }
  if (cfgRes?.config) render(cfgRes.config);

  el.btnAddCustomUrl.addEventListener('click', () => {
    const url = el.customUrlInput.value.trim();
    const name = el.customUrlName.value.trim() || url;
    if (!url.startsWith('http')) return;
    customFilterUrls.push({ id: `custom_${Date.now()}`, name, url, enabled: true });
    el.customUrlInput.value = '';
    el.customUrlName.value = '';
    renderCustomUrls();
  });

  el.btnApplyProfile.addEventListener('click', async () => {
    const res = await chrome.runtime.sendMessage({
      type: 'APPLY_PROFILE',
      profileId: el.optProfileSelect.value
    });
    if (res?.config) render(res.config);
  });

  el.btnRefreshFirewall.addEventListener('click', async () => {
    el.fwStatusMsg.textContent = 'Fetching & compiling up to 25,000+ rules from selected lists...';
    await collectAndSave();
    const res = await chrome.runtime.sendMessage({ type: 'REFRESH_FIREWALL' });
    if (res?.config) render(res.config);
    el.fwStatusMsg.textContent = `Updated! Active rules: ${res?.count || 0}`;
  });

  el.btnTestDoh.addEventListener('click', async () => {
    el.dohTestOutput.textContent = 'Testing DoH...';
    const res = await chrome.runtime.sendMessage({ type: 'TEST_DOH', domain: 'example.com' });
    el.dohTestOutput.textContent = JSON.stringify(res?.result || res, null, 2);
  });

  el.btnRotateDoh.addEventListener('click', async () => {
    const res = await chrome.runtime.sendMessage({ type: 'ROTATE_DNS' });
    el.dohTestOutput.textContent = `Switched active DoH provider:\n${JSON.stringify(res?.provider, null, 2)}`;
  });

  let autoSaveTimer = null;
  function scheduleAutoSave() {
    clearTimeout(autoSaveTimer);
    autoSaveTimer = setTimeout(() => { collectAndSave(); }, 250);
  }

  document.querySelectorAll('input, select, textarea').forEach((node) => {
    if (node.id === 'custom-url-name' || node.id === 'custom-url-input' || node.id === 'opt-profile-select') return;
    node.addEventListener('change', scheduleAutoSave);
    if (node.tagName === 'TEXTAREA' || node.type === 'text' || node.type === 'number') {
      node.addEventListener('input', scheduleAutoSave);
    }
  });

  el.filterCategoriesContainer.addEventListener('change', scheduleAutoSave);
  el.customUrlsList.addEventListener('change', scheduleAutoSave);

  el.btnReset.addEventListener('click', async () => {
    const res = await chrome.runtime.sendMessage({ type: 'RESET_CONFIG' });
    if (res?.config) render(res.config);
  });
});
