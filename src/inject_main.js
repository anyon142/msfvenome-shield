// MAIN-world anti-fingerprinting injector (hardened against CreepJS, BrowserLeaks, PixelScan, FingerprintJS)
(function () {
  if (window.__shieldfp_injected__) return;
  Object.defineProperty(window, '__shieldfp_injected__', { value: true, enumerable: false, configurable: false });

  const EVENT_NAME = '__shieldfp_config__';

  let config = {
    enabled: true,
    seed: 133742,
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
    userAgent: { enabled: false, customUA: '', platform: '', languages: ['en-US', 'en'] },
    webrtc: { enabled: true, blockJS: true, spoofMediaDevices: true },
    geolocation: { enabled: false, latitude: 51.5074, longitude: -0.1278, accuracy: 50 },
    timezone: { enabled: false, timezone: 'UTC' },
    fonts: { enabled: true, mode: 'noise', allowedFonts: ['Arial', 'Helvetica', 'Times New Roman', 'Courier New', 'Verdana', 'Georgia'] },
    webgl: {
      enabled: true,
      vendor: 'Google Inc. (NVIDIA)',
      renderer: 'ANGLE (NVIDIA, NVIDIA GeForce RTX 3060 Direct3D11 vs_5_0 ps_5_0, D3D11)',
      version: 'WebGL 1.0 (OpenGL ES 2.0 Chromium)'
    },
    audio: { enabled: true, noise: 0.0001 },
    battery: { enabled: true, charging: true, level: 0.87, chargingTime: 0, dischargingTime: Infinity },
    hardware: { enabled: true, cores: 8, memory: 8 },
    screen: { enabled: false, width: 1920, height: 1080, colorDepth: 24, pixelRatio: 1 }
  };

  window.addEventListener(EVENT_NAME, (e) => {
    try {
      if (e && e.detail) {
        const parsed = typeof e.detail === 'string' ? JSON.parse(e.detail) : e.detail;
        if (parsed && typeof parsed === 'object') config = parsed;
      }
    } catch (_) {}
  });

  // =========================================================================
  // 0. STEALTH: Native Function.prototype.toString Masking
  // =========================================================================
  const nativeToStringMap = new WeakMap();
  const origFnToString = Function.prototype.toString;

  function maskNative(fn, name) {
    const fnName = name || fn.name || '';
    nativeToStringMap.set(fn, `function ${fnName}() { [native code] }`);
    return fn;
  }

  const spoofedToString = function toString() {
    if (nativeToStringMap.has(this)) {
      return nativeToStringMap.get(this);
    }
    return origFnToString.apply(this, arguments);
  };
  maskNative(spoofedToString, 'toString');
  Function.prototype.toString = spoofedToString;

  function defineProtoGetter(proto, prop, getter) {
    try {
      const fn = maskNative(getter, `get ${prop}`);
      Object.defineProperty(proto, prop, {
        get: fn,
        enumerable: true,
        configurable: true
      });
    } catch (_) {}
  }

  function patchMethod(proto, methodName, impl) {
    try {
      if (!proto || typeof proto[methodName] !== 'function') return;
      maskNative(impl, methodName);
      proto[methodName] = impl;
    } catch (_) {}
  }

  // Deterministic PRNG (Mulberry32)
  function seededNoise(index) {
    let t = (config.seed || 133742) + index * 0x6D2B79F5;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  function isActive(feature) {
    return Boolean(config.enabled && config.fingerprint?.enabled && config.fingerprint?.[feature]);
  }

  // =========================================================================
  // 1. CANVAS & OFFSCREENCANVAS SPOOFING
  // =========================================================================
  const origToDataURL = HTMLCanvasElement.prototype.toDataURL;
  const origToBlob = HTMLCanvasElement.prototype.toBlob;
  const origGetImageData = CanvasRenderingContext2D.prototype.getImageData;

  function addCanvasNoise(canvas) {
    try {
      if (!canvas || canvas.width === 0 || canvas.height === 0) return canvas;
      if (config.canvas?.mode === 'off') return canvas;
      const clone = document.createElement('canvas');
      clone.width = canvas.width;
      clone.height = canvas.height;
      const ctx = clone.getContext('2d');
      if (!ctx) return canvas;
      ctx.drawImage(canvas, 0, 0);
      const img = origGetImageData.call(ctx, 0, 0, clone.width, clone.height);
      const step = Math.max(4, Math.floor(img.data.length / 256) * 4);
      const dimSeed = (clone.width * 31 + clone.height) & 0xFFFF;
      const intensity = Math.max(1, Math.min(5, Number(config.canvas?.intensity) || 1));
      const isRandom = config.canvas?.mode === 'random';
      for (let i = 0; i < img.data.length; i += step) {
        const r = isRandom ? Math.random() : seededNoise(i + dimSeed);
        const delta = r > 0.5 ? intensity : -intensity;
        img.data[i] = Math.min(255, Math.max(0, img.data[i] + delta));
      }
      ctx.putImageData(img, 0, 0);
      return clone;
    } catch (_) {
      return canvas;
    }
  }

  patchMethod(HTMLCanvasElement.prototype, 'toDataURL', function toDataURL(...args) {
    if (isActive('canvas')) {
      return origToDataURL.apply(addCanvasNoise(this), args);
    }
    return origToDataURL.apply(this, args);
  });

  patchMethod(HTMLCanvasElement.prototype, 'toBlob', function toBlob(callback, ...args) {
    if (isActive('canvas')) {
      return origToBlob.call(addCanvasNoise(this), callback, ...args);
    }
    return origToBlob.call(this, callback, ...args);
  });

  patchMethod(CanvasRenderingContext2D.prototype, 'getImageData', function getImageData(...args) {
    const img = origGetImageData.apply(this, args);
    if (isActive('canvas') && img && img.data) {
      const step = Math.max(4, Math.floor(img.data.length / 256) * 4);
      const dimSeed = (img.width * 31 + img.height) & 0xFFFF;
      for (let i = 0; i < img.data.length; i += step) {
        const delta = seededNoise(i + dimSeed) > 0.5 ? 1 : -1;
        img.data[i] = Math.min(255, Math.max(0, img.data[i] + delta));
      }
    }
    return img;
  });

  if (typeof OffscreenCanvas !== 'undefined' && OffscreenCanvas.prototype.convertToBlob) {
    const origConvertToBlob = OffscreenCanvas.prototype.convertToBlob;
    patchMethod(OffscreenCanvas.prototype, 'convertToBlob', function convertToBlob(...args) {
      if (isActive('canvas') && this.width > 0 && this.height > 0) {
        try {
          const ctx = this.getContext('2d');
          if (ctx) {
            const img = ctx.getImageData(0, 0, this.width, this.height);
            const step = Math.max(4, Math.floor(img.data.length / 256) * 4);
            for (let i = 0; i < img.data.length; i += step) {
              img.data[i] = Math.min(255, Math.max(0, img.data[i] + (seededNoise(i) > 0.5 ? 1 : -1)));
            }
            ctx.putImageData(img, 0, 0);
          }
        } catch (_) {}
      }
      return origConvertToBlob.apply(this, args);
    });
  }

  // =========================================================================
  // 2. WEBGL / WEBGL2 SPOOFING
  // =========================================================================
  function patchWebGL(proto) {
    if (!proto) return;
    const origGetParam = proto.getParameter;
    patchMethod(proto, 'getParameter', function getParameter(param) {
      if (isActive('webgl') && config.webgl?.enabled) {
        if (param === 0x1F00 || param === 0x9245) return config.webgl.vendor || 'Google Inc. (NVIDIA)';
        if (param === 0x1F01 || param === 0x9246) return config.webgl.renderer || 'ANGLE (NVIDIA)';
        if (param === 0x1F02 && config.webgl.version) return config.webgl.version;
        if (param === 0x8B8C && config.webgl.shadingLanguageVersion) return config.webgl.shadingLanguageVersion;
      }
      return origGetParam.apply(this, arguments);
    });

    const origReadPixels = proto.readPixels;
    if (origReadPixels) {
      patchMethod(proto, 'readPixels', function readPixels(...args) {
        origReadPixels.apply(this, args);
        if (isActive('webgl') && config.webgl?.readPixelsNoise !== false && args[6] && args[6].length) {
          const buf = args[6];
          const idx = Math.floor(seededNoise(17) * Math.min(buf.length, 64));
          if (typeof buf[idx] === 'number') {
            buf[idx] = buf[idx] ^ 1;
          }
        }
      });
    }
  }
  if (typeof WebGLRenderingContext !== 'undefined') patchWebGL(WebGLRenderingContext.prototype);
  if (typeof WebGL2RenderingContext !== 'undefined') patchWebGL(WebGL2RenderingContext.prototype);

  // =========================================================================
  // 3. AUDIO CONTEXT SPOOFING
  // =========================================================================
  if (typeof AnalyserNode !== 'undefined') {
    const origByteFreq = AnalyserNode.prototype.getByteFrequencyData;
    patchMethod(AnalyserNode.prototype, 'getByteFrequencyData', function getByteFrequencyData(array) {
      origByteFreq.apply(this, arguments);
      if (isActive('audio') && config.audio?.enabled && array) {
        for (let i = 0; i < array.length; i += 8) {
          array[i] = Math.min(255, Math.max(0, array[i] + (seededNoise(i) > 0.5 ? 1 : -1)));
        }
      }
    });

    const origFloatFreq = AnalyserNode.prototype.getFloatFrequencyData;
    patchMethod(AnalyserNode.prototype, 'getFloatFrequencyData', function getFloatFrequencyData(array) {
      origFloatFreq.apply(this, arguments);
      if (isActive('audio') && config.audio?.enabled && array) {
        const amp = Number(config.audio.noise) || 0.0001;
        for (let i = 0; i < array.length; i += 8) {
          array[i] += (seededNoise(i) - 0.5) * amp;
        }
      }
    });

    const origFloatTime = AnalyserNode.prototype.getFloatTimeDomainData;
    if (origFloatTime) {
      patchMethod(AnalyserNode.prototype, 'getFloatTimeDomainData', function getFloatTimeDomainData(array) {
        origFloatTime.apply(this, arguments);
        if (isActive('audio') && config.audio?.enabled && array) {
          const amp = Number(config.audio.noise) || 0.0001;
          for (let i = 0; i < array.length; i += 16) {
            array[i] += (seededNoise(i + 5) - 0.5) * amp;
          }
        }
      });
    }
  }

  if (typeof AudioBuffer !== 'undefined') {
    const origGetChannelData = AudioBuffer.prototype.getChannelData;
    patchMethod(AudioBuffer.prototype, 'getChannelData', function getChannelData(channel) {
      const data = origGetChannelData.apply(this, arguments);
      if (isActive('audio') && config.audio?.enabled && data && !data.__shieldfp_noisy) {
        const amp = Number(config.audio.noise) || 0.0001;
        const step = Math.max(1, Math.floor(data.length / 128));
        for (let i = 0; i < data.length; i += step) {
          data[i] += (seededNoise(i + channel) - 0.5) * amp;
        }
        try {
          Object.defineProperty(data, '__shieldfp_noisy', { value: true, enumerable: false });
        } catch (_) {}
      }
      return data;
    });
  }

  // =========================================================================
  // 4. FONTS & CLIENT RECTS (Element + Range + offsetWidth/offsetHeight) SPOOFING
  // =========================================================================
  const origMeasureText = CanvasRenderingContext2D.prototype.measureText;
  patchMethod(CanvasRenderingContext2D.prototype, 'measureText', function measureText(text) {
    const metrics = origMeasureText.apply(this, arguments);
    if (isActive('font') && config.fonts?.enabled && metrics) {
      const jitter = (seededNoise((text || '').length + 31) - 0.5) * 0.02;
      try {
        const spoofedWidth = metrics.width + jitter;
        Object.defineProperty(metrics, 'width', {
          get: maskNative(() => spoofedWidth, 'get width'),
          configurable: true
        });
      } catch (_) {}
    }
    return metrics;
  });

  // Neutralize CSS-based font enumeration (offsetWidth / offsetHeight on font-probing spans)
  const GENERIC_FONTS = new Set(['serif', 'sans-serif', 'monospace', 'cursive', 'fantasy', 'system-ui', 'ui-serif', 'ui-sans-serif', 'ui-monospace', '']);
  const origOffsetWidthDesc = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'offsetWidth');
  const origOffsetHeightDesc = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'offsetHeight');

  function isFontProbeElement(el) {
    if (!el || !el.style) return false;
    const ff = (el.style.fontFamily || '').trim();
    if (!ff) return false;
    // Only apply to hidden/offscreen font-probing elements so real UI & widgets never thrash
    const isHidden = el.style.visibility === 'hidden' || el.style.position === 'absolute' || el.style.left === '-9999px';
    if (!isHidden) return false;
    const first = ff.split(',')[0].replace(/['"]/g, '').trim().toLowerCase();
    return Boolean(first && !GENERIC_FONTS.has(first));
  }

  if (origOffsetWidthDesc?.get) {
    defineProtoGetter(HTMLElement.prototype, 'offsetWidth', function () {
      const val = origOffsetWidthDesc.get.call(this);
      if (isActive('font') && config.fonts?.enabled && isFontProbeElement(this)) {
        const ff = this.style.fontFamily || '';
        const first = ff.split(',')[0].replace(/['"]/g, '').trim().toLowerCase();
        let hash = 0;
        for (let i = 0; i < first.length; i++) hash = (hash * 31 + first.charCodeAt(i)) | 0;
        return val + (seededNoise(Math.abs(hash)) > 0.5 ? 1 : -1);
      }
      return val;
    });
  }

  if (origOffsetHeightDesc?.get) {
    defineProtoGetter(HTMLElement.prototype, 'offsetHeight', function () {
      const val = origOffsetHeightDesc.get.call(this);
      if (isActive('font') && config.fonts?.enabled && isFontProbeElement(this)) {
        const ff = this.style.fontFamily || '';
        const first = ff.split(',')[0].replace(/['"]/g, '').trim().toLowerCase();
        let hash = 0;
        for (let i = 0; i < first.length; i++) hash = (hash * 31 + first.charCodeAt(i)) | 0;
        return val + (seededNoise(Math.abs(hash) + 7) > 0.5 ? 1 : -1);
      }
      return val;
    });
  }

  if (typeof FontFaceSet !== 'undefined' && FontFaceSet.prototype.check) {
    const origFontCheck = FontFaceSet.prototype.check;
    patchMethod(FontFaceSet.prototype, 'check', function check(fontSpec) {
      if (isActive('font') && config.fonts?.enabled && config.fonts?.mode === 'whitelist') {
        const allowed = config.fonts.allowedFonts || [];
        const lower = String(fontSpec || '').toLowerCase();
        if (!allowed.some((f) => lower.includes(f.toLowerCase()))) return false;
      }
      return origFontCheck.apply(this, arguments);
    });
  }

  function jitterRect(rect, idxSeed = 11) {
    if (!rect) return rect;
    const dx = (seededNoise(idxSeed) - 0.5) * 0.002;
    const dy = (seededNoise(idxSeed + 2) - 0.5) * 0.002;
    return new DOMRect(rect.x + dx, rect.y + dy, rect.width + dx, rect.height + dy);
  }

  function jitterRectList(list) {
    if (!isActive('rects') || !list) return list;
    const arr = [];
    for (let i = 0; i < list.length; i++) {
      arr.push(jitterRect(list[i], 11 + i));
    }
    arr.item = maskNative(function (index) { return arr[index] || null; }, 'item');
    try {
      if (typeof DOMRectList !== 'undefined') Object.setPrototypeOf(arr, DOMRectList.prototype);
    } catch (_) {}
    return arr;
  }

  const origElemBoundingRect = Element.prototype.getBoundingClientRect;
  patchMethod(Element.prototype, 'getBoundingClientRect', function getBoundingClientRect() {
    const rect = origElemBoundingRect.apply(this, arguments);
    return isActive('rects') ? jitterRect(rect, 11) : rect;
  });

  const origElemClientRects = Element.prototype.getClientRects;
  patchMethod(Element.prototype, 'getClientRects', function getClientRects() {
    return jitterRectList(origElemClientRects.apply(this, arguments));
  });

  if (typeof Range !== 'undefined') {
    const origRangeBoundingRect = Range.prototype.getBoundingClientRect;
    patchMethod(Range.prototype, 'getBoundingClientRect', function getBoundingClientRect() {
      const rect = origRangeBoundingRect.apply(this, arguments);
      return isActive('rects') ? jitterRect(rect, 19) : rect;
    });

    const origRangeClientRects = Range.prototype.getClientRects;
    patchMethod(Range.prototype, 'getClientRects', function getClientRects() {
      return jitterRectList(origRangeClientRects.apply(this, arguments));
    });
  }

  // =========================================================================
  // 5. GEOLOCATION SPOOFING
  // =========================================================================
  if (typeof Geolocation !== 'undefined') {
    const origGetCurrentPos = Geolocation.prototype.getCurrentPosition;
    const origWatchPos = Geolocation.prototype.watchPosition;

    const buildPos = () => ({
      coords: {
        latitude: Number(config.geolocation.latitude) || 0,
        longitude: Number(config.geolocation.longitude) || 0,
        accuracy: Number(config.geolocation.accuracy) || 50,
        altitude: null,
        altitudeAccuracy: null,
        heading: null,
        speed: null
      },
      timestamp: Date.now()
    });

    patchMethod(Geolocation.prototype, 'getCurrentPosition', function getCurrentPosition(success, error, options) {
      if (config.enabled && config.geolocation?.enabled) {
        if (typeof success === 'function') setTimeout(() => success(buildPos()), 10);
        return;
      }
      return origGetCurrentPos.call(this, success, error, options);
    });

    patchMethod(Geolocation.prototype, 'watchPosition', function watchPosition(success, error, options) {
      if (config.enabled && config.geolocation?.enabled) {
        if (typeof success === 'function') setTimeout(() => success(buildPos()), 10);
        return 1;
      }
      return origWatchPos.call(this, success, error, options);
    });
  }

  // =========================================================================
  // 6. TIMEZONE SPOOFING (Intl + Date.getTimezoneOffset + Date.toString)
  // =========================================================================
  const OrigDateTimeFormat = Intl.DateTimeFormat;
  const origResolvedOptions = Intl.DateTimeFormat.prototype.resolvedOptions;
  const origGetTimezoneOffset = Date.prototype.getTimezoneOffset;
  const origDateToString = Date.prototype.toString;
  const origDateToTimeString = Date.prototype.toTimeString;
  const origToLocaleString = Date.prototype.toLocaleString;
  const origToLocaleDateString = Date.prototype.toLocaleDateString;
  const origToLocaleTimeString = Date.prototype.toLocaleTimeString;

  function getOffsetMinutesForTimezone(date, timeZone) {
    try {
      const utcDate = new Date(date.toLocaleString('en-US', { timeZone: 'UTC' }));
      const tzDate = new Date(date.toLocaleString('en-US', { timeZone }));
      return Math.round((utcDate.getTime() - tzDate.getTime()) / 60000);
    } catch (_) {
      return 0;
    }
  }

  function formatGmtOffset(offsetMinutes) {
    const sign = offsetMinutes <= 0 ? '+' : '-';
    const abs = Math.abs(offsetMinutes);
    const hh = String(Math.floor(abs / 60)).padStart(2, '0');
    const mm = String(abs % 60).padStart(2, '0');
    return `GMT${sign}${hh}${mm}`;
  }

  const SpoofedDateTimeFormat = function DateTimeFormat(locales, options) {
    if (config.enabled && config.timezone?.enabled && config.timezone?.timezone) {
      const opts = Object.assign({}, options || {});
      if (!opts.timeZone) opts.timeZone = config.timezone.timezone;
      return new OrigDateTimeFormat(locales, opts);
    }
    return new OrigDateTimeFormat(locales, options);
  };
  SpoofedDateTimeFormat.prototype = OrigDateTimeFormat.prototype;
  SpoofedDateTimeFormat.supportedLocalesOf = OrigDateTimeFormat.supportedLocalesOf;
  maskNative(SpoofedDateTimeFormat, 'DateTimeFormat');
  Intl.DateTimeFormat = SpoofedDateTimeFormat;

  patchMethod(Intl.DateTimeFormat.prototype, 'resolvedOptions', function resolvedOptions() {
    const res = origResolvedOptions.apply(this, arguments);
    if (config.enabled && config.timezone?.enabled && config.timezone?.timezone) {
      res.timeZone = config.timezone.timezone;
    }
    return res;
  });

  patchMethod(Date.prototype, 'getTimezoneOffset', function getTimezoneOffset() {
    if (config.enabled && config.timezone?.enabled && config.timezone?.timezone) {
      return getOffsetMinutesForTimezone(this, config.timezone.timezone);
    }
    return origGetTimezoneOffset.apply(this, arguments);
  });

  patchMethod(Date.prototype, 'toLocaleString', function toLocaleString(locales, options) {
    if (config.enabled && config.timezone?.enabled && config.timezone?.timezone) {
      const opts = Object.assign({ timeZone: config.timezone.timezone }, options || {});
      return origToLocaleString.call(this, locales, opts);
    }
    return origToLocaleString.apply(this, arguments);
  });

  patchMethod(Date.prototype, 'toLocaleDateString', function toLocaleDateString(locales, options) {
    if (config.enabled && config.timezone?.enabled && config.timezone?.timezone) {
      const opts = Object.assign({ timeZone: config.timezone.timezone }, options || {});
      return origToLocaleDateString.call(this, locales, opts);
    }
    return origToLocaleDateString.apply(this, arguments);
  });

  patchMethod(Date.prototype, 'toLocaleTimeString', function toLocaleTimeString(locales, options) {
    if (config.enabled && config.timezone?.enabled && config.timezone?.timezone) {
      const opts = Object.assign({ timeZone: config.timezone.timezone }, options || {});
      return origToLocaleTimeString.call(this, locales, opts);
    }
    return origToLocaleTimeString.apply(this, arguments);
  });

  patchMethod(Date.prototype, 'toString', function toString() {
    if (config.enabled && config.timezone?.enabled && config.timezone?.timezone) {
      const tz = config.timezone.timezone;
      const offset = getOffsetMinutesForTimezone(this, tz);
      const gmt = formatGmtOffset(offset);
      const parts = new OrigDateTimeFormat('en-US', {
        timeZone: tz,
        weekday: 'short',
        month: 'short',
        day: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false,
        timeZoneName: 'long'
      }).formatToParts(this);
      const get = (t) => parts.find((p) => p.type === t)?.value || '';
      return `${get('weekday')} ${get('month')} ${get('day')} ${get('year')} ${get('hour')}:${get('minute')}:${get('second')} ${gmt} (${get('timeZoneName')})`;
    }
    return origDateToString.apply(this, arguments);
  });

  patchMethod(Date.prototype, 'toTimeString', function toTimeString() {
    if (config.enabled && config.timezone?.enabled && config.timezone?.timezone) {
      return this.toString().split(' ').slice(4).join(' ');
    }
    return origDateToTimeString.apply(this, arguments);
  });

  // =========================================================================
  // 7. NAVIGATOR PROTOTYPE SPOOFING (User-Agent, Client Hints, Hardware)
  // =========================================================================
  const origUA = navigator.userAgent;
  const origPlatform = navigator.platform;
  const origLanguages = navigator.languages;
  const origCores = navigator.hardwareConcurrency;
  const origMem = navigator.deviceMemory;
  const origUserAgentData = navigator.userAgentData;

  defineProtoGetter(Navigator.prototype, 'userAgent', () =>
    (config.enabled && config.userAgent?.enabled && config.userAgent?.customUA)
      ? config.userAgent.customUA
      : origUA
  );
  defineProtoGetter(Navigator.prototype, 'appVersion', () =>
    (config.enabled && config.userAgent?.enabled && config.userAgent?.customUA)
      ? config.userAgent.customUA.replace(/^Mozilla\//, '')
      : origUA.replace(/^Mozilla\//, '')
  );
  defineProtoGetter(Navigator.prototype, 'platform', () =>
    (config.enabled && config.userAgent?.enabled && config.userAgent?.platform)
      ? config.userAgent.platform
      : origPlatform
  );
  defineProtoGetter(Navigator.prototype, 'languages', () =>
    (config.enabled && config.userAgent?.enabled && Array.isArray(config.userAgent?.languages))
      ? config.userAgent.languages
      : origLanguages
  );
  defineProtoGetter(Navigator.prototype, 'language', () =>
    (config.enabled && config.userAgent?.enabled && Array.isArray(config.userAgent?.languages))
      ? config.userAgent.languages[0]
      : origLanguages[0]
  );
  defineProtoGetter(Navigator.prototype, 'webdriver', () =>
    isActive('navigator') ? Boolean(config.navigator?.webdriver) : false
  );
  defineProtoGetter(Navigator.prototype, 'doNotTrack', () =>
    isActive('navigator') ? (config.navigator?.doNotTrack ?? '1') : null
  );
  defineProtoGetter(Navigator.prototype, 'maxTouchPoints', () =>
    isActive('navigator') ? Number(config.navigator?.maxTouchPoints ?? 0) : 0
  );
  defineProtoGetter(Navigator.prototype, 'pdfViewerEnabled', () =>
    isActive('navigator') ? (config.navigator?.pdfViewerEnabled !== false) : true
  );
  defineProtoGetter(Navigator.prototype, 'hardwareConcurrency', () =>
    (isActive('hardware') && config.hardware?.enabled) ? Number(config.hardware.cores) || 8 : origCores
  );
  defineProtoGetter(Navigator.prototype, 'deviceMemory', () =>
    (isActive('hardware') && config.hardware?.enabled) ? Number(config.hardware.memory) || 8 : origMem
  );

  // Normalize navigator.plugins with a stable cached reference (navigator.plugins === navigator.plugins)
  const origPlugins = navigator.plugins;
  const STANDARD_PDF_PLUGINS = [
    { name: 'PDF Viewer', filename: 'internal-pdf-viewer', description: 'Portable Document Format' },
    { name: 'Chrome PDF Viewer', filename: 'internal-pdf-viewer', description: 'Portable Document Format' },
    { name: 'Chromium PDF Viewer', filename: 'internal-pdf-viewer', description: 'Portable Document Format' },
    { name: 'Microsoft Edge PDF Viewer', filename: 'internal-pdf-viewer', description: 'Portable Document Format' },
    { name: 'WebKit built-in PDF', filename: 'internal-pdf-viewer', description: 'Portable Document Format' }
  ];
  const cachedPluginArray = STANDARD_PDF_PLUGINS.map((p) => ({
    name: p.name,
    filename: p.filename,
    description: p.description,
    length: 1
  }));
  cachedPluginArray.item = maskNative((i) => cachedPluginArray[i] || null, 'item');
  cachedPluginArray.namedItem = maskNative((n) => cachedPluginArray.find((p) => p.name === n) || null, 'namedItem');
  cachedPluginArray.refresh = maskNative(() => {}, 'refresh');
  try {
    if (typeof PluginArray !== 'undefined') Object.setPrototypeOf(cachedPluginArray, PluginArray.prototype);
  } catch (_) {}

  defineProtoGetter(Navigator.prototype, 'plugins', () => {
    if (!isActive('navigator') || config.navigator?.spoofPlugins === false) return origPlugins;
    return cachedPluginArray;
  });

  // Spoof navigator.userAgentData with a stable cached object per platform
  const cachedUADataMap = new Map();
  if ('userAgentData' in Navigator.prototype) {
    defineProtoGetter(Navigator.prototype, 'userAgentData', () => {
      if (!(config.enabled && config.userAgent?.enabled)) return origUserAgentData;
      const platRaw = (config.userAgent.platform || '').toLowerCase();
      const chPlatform = platRaw.includes('mac') ? 'macOS' : platRaw.includes('linux') ? 'Linux' : 'Windows';
      if (cachedUADataMap.has(chPlatform)) return cachedUADataMap.get(chPlatform);
      const brands = [
        { brand: 'Chromium', version: '131' },
        { brand: 'Not_A Brand', version: '24' }
      ];
      const uaObj = {
        brands,
        mobile: false,
        platform: chPlatform,
        getHighEntropyValues: maskNative(() => Promise.resolve({
          brands,
          mobile: false,
          platform: chPlatform,
          platformVersion: '15.0.0',
          architecture: 'x86',
          bitness: '64',
          model: '',
          uaFullVersion: '131.0.0.0'
        }), 'getHighEntropyValues'),
        toJSON: maskNative(() => ({ brands, mobile: false, platform: chPlatform }), 'toJSON')
      };
      cachedUADataMap.set(chPlatform, uaObj);
      return uaObj;
    });
  }

  // =========================================================================
  // 8. WEBRTC & MEDIA DEVICES PROTECTION
  // =========================================================================
  const OrigRTCPeerConnection = window.RTCPeerConnection || window.webkitRTCPeerConnection;
  if (OrigRTCPeerConnection) {
    const SpoofedRTCPeerConnection = function RTCPeerConnection(...args) {
      if (config.enabled && config.webrtc?.enabled && config.webrtc?.blockJS) {
        const pc = new OrigRTCPeerConnection({ iceServers: [] });
        pc.addIceCandidate = maskNative(() => Promise.resolve(), 'addIceCandidate');
        const origCreateOffer = pc.createOffer.bind(pc);
        pc.createOffer = maskNative((...oArgs) =>
          origCreateOffer(...oArgs).then((offer) => {
            if (offer && offer.sdp) {
              offer.sdp = offer.sdp.replace(/a=candidate:.*\r\n/g, '');
            }
            return offer;
          }), 'createOffer');
        return pc;
      }
      return new OrigRTCPeerConnection(...args);
    };
    SpoofedRTCPeerConnection.prototype = OrigRTCPeerConnection.prototype;
    maskNative(SpoofedRTCPeerConnection, 'RTCPeerConnection');
    window.RTCPeerConnection = SpoofedRTCPeerConnection;
    if (window.webkitRTCPeerConnection) window.webkitRTCPeerConnection = SpoofedRTCPeerConnection;
  }

  if (typeof MediaDevices !== 'undefined' && MediaDevices.prototype.enumerateDevices) {
    const origEnumDevices = MediaDevices.prototype.enumerateDevices;
    patchMethod(MediaDevices.prototype, 'enumerateDevices', function enumerateDevices() {
      if (config.enabled && config.webrtc?.enabled && config.webrtc?.spoofMediaDevices) {
        return Promise.resolve([]);
      }
      return origEnumDevices.apply(this, arguments);
    });
  }

  // =========================================================================
  // 9. SCREEN, BATTERY & SPEECH VOICES SPOOFING
  // =========================================================================
  const origScreen = {
    width: window.screen.width,
    height: window.screen.height,
    availWidth: window.screen.availWidth,
    availHeight: window.screen.availHeight,
    colorDepth: window.screen.colorDepth,
    pixelDepth: window.screen.pixelDepth
  };

  defineProtoGetter(Screen.prototype, 'width', () =>
    (config.enabled && config.screen?.enabled) ? Number(config.screen.width) || 1920 : origScreen.width
  );
  defineProtoGetter(Screen.prototype, 'height', () =>
    (config.enabled && config.screen?.enabled) ? Number(config.screen.height) || 1080 : origScreen.height
  );
  defineProtoGetter(Screen.prototype, 'availWidth', () =>
    (config.enabled && config.screen?.enabled) ? (Number(config.screen.availWidth) || Number(config.screen.width) || 1920) : origScreen.availWidth
  );
  defineProtoGetter(Screen.prototype, 'availHeight', () =>
    (config.enabled && config.screen?.enabled) ? (Number(config.screen.availHeight) || (Number(config.screen.height) || 1080) - 40) : origScreen.availHeight
  );
  defineProtoGetter(Screen.prototype, 'colorDepth', () =>
    (config.enabled && config.screen?.enabled) ? Number(config.screen.colorDepth) || 24 : origScreen.colorDepth
  );
  defineProtoGetter(Screen.prototype, 'pixelDepth', () =>
    (config.enabled && config.screen?.enabled) ? Number(config.screen.pixelDepth) || 24 : origScreen.pixelDepth
  );

  const origDPR = window.devicePixelRatio;
  defineProtoGetter(window, 'devicePixelRatio', () =>
    (config.enabled && config.screen?.enabled) ? (Number(config.screen.pixelRatio) || 1) : origDPR
  );
  defineProtoGetter(Screen.prototype, 'availLeft', () =>
    (config.enabled && config.screen?.enabled) ? 0 : origScreen.availLeft || 0
  );
  defineProtoGetter(Screen.prototype, 'availTop', () =>
    (config.enabled && config.screen?.enabled) ? 0 : origScreen.availTop || 0
  );

  // Spoof navigator.connection (NetworkInformation API)
  const origConnection = navigator.connection;
  if ('connection' in Navigator.prototype) {
    const spoofedConn = {
      effectiveType: '4g',
      rtt: 50,
      downlink: 10,
      saveData: false,
      addEventListener: maskNative(() => {}, 'addEventListener'),
      removeEventListener: maskNative(() => {}, 'removeEventListener')
    };
    defineProtoGetter(Navigator.prototype, 'connection', () => {
      if (isActive('navigator') && config.navigator?.spoofConnection !== false) {
        spoofedConn.effectiveType = config.navigator?.connectionType || '4g';
        return spoofedConn;
      }
      return origConnection;
    });
  }

  // Block peripheral hardware enumeration APIs (Bluetooth, USB, Serial, HID)
  if (typeof Bluetooth !== 'undefined' && Bluetooth.prototype.getAvailability) {
    const origBt = Bluetooth.prototype.getAvailability;
    patchMethod(Bluetooth.prototype, 'getAvailability', function getAvailability() {
      if (isActive('navigator') && config.navigator?.blockHardwareAPIs !== false) {
        return Promise.resolve(false);
      }
      return origBt.apply(this, arguments);
    });
  }
  if (typeof USB !== 'undefined' && USB.prototype.getDevices) {
    const origUsb = USB.prototype.getDevices;
    patchMethod(USB.prototype, 'getDevices', function getDevices() {
      if (isActive('navigator') && config.navigator?.blockHardwareAPIs !== false) {
        return Promise.resolve([]);
      }
      return origUsb.apply(this, arguments);
    });
  }
  if (typeof Serial !== 'undefined' && Serial.prototype.getPorts) {
    const origSerial = Serial.prototype.getPorts;
    patchMethod(Serial.prototype, 'getPorts', function getPorts() {
      if (isActive('navigator') && config.navigator?.blockHardwareAPIs !== false) {
        return Promise.resolve([]);
      }
      return origSerial.apply(this, arguments);
    });
  }
  if (typeof HID !== 'undefined' && HID.prototype.getDevices) {
    const origHid = HID.prototype.getDevices;
    patchMethod(HID.prototype, 'getDevices', function getDevices() {
      if (isActive('navigator') && config.navigator?.blockHardwareAPIs !== false) {
        return Promise.resolve([]);
      }
      return origHid.apply(this, arguments);
    });
  }

  if (Navigator.prototype.getBattery) {
    const origGetBattery = Navigator.prototype.getBattery;
    patchMethod(Navigator.prototype, 'getBattery', function getBattery() {
      if (isActive('battery') && config.battery?.enabled) {
        return Promise.resolve({
          charging: Boolean(config.battery.charging),
          chargingTime: Number(config.battery.chargingTime) || 0,
          dischargingTime: Infinity,
          level: Number(config.battery.level) || 0.87,
          addEventListener: maskNative(() => {}, 'addEventListener'),
          removeEventListener: maskNative(() => {}, 'removeEventListener'),
          dispatchEvent: maskNative(() => true, 'dispatchEvent')
        });
      }
      return origGetBattery.apply(this, arguments);
    });
  }

  if (typeof SpeechSynthesis !== 'undefined' && SpeechSynthesis.prototype.getVoices) {
    const origGetVoices = SpeechSynthesis.prototype.getVoices;
    patchMethod(SpeechSynthesis.prototype, 'getVoices', function getVoices() {
      if (isActive('navigator') && config.navigator?.spoofVoices !== false) {
        return [];
      }
      return origGetVoices.apply(this, arguments);
    });
  }
})();
