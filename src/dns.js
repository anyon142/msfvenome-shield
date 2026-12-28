// DoH (DNS-over-HTTPS) Rotation & Leak Check Helper
// Note: Chrome/Brave MV3 extensions cannot directly alter the OS UDP/TCP DNS resolver,
// so this module manages continuous DoH provider rotation, DoH connectivity verification,
// and coordinates with browser WebRTC privacy policies to prevent local IP/DNS leaks.

export class DoHManager {
  constructor(config, onUpdate) {
    this.config = config;
    this.onUpdate = onUpdate;
  }

  updateConfig(config) {
    this.config = config;
  }

  getActiveProvider() {
    const providers = this.config.dns?.providers || [];
    if (providers.length === 0) {
      return { id: 'cloudflare', name: 'Cloudflare (1.1.1.1)', url: 'https://cloudflare-dns.com/dns-query', ip: '1.1.1.1' };
    }
    const idx = (this.config.dns.activeProviderIndex || 0) % providers.length;
    return providers[idx];
  }

  rotateProvider() {
    const providers = this.config.dns?.providers || [];
    if (providers.length === 0) return null;
    const nextIdx = ((this.config.dns.activeProviderIndex || 0) + 1) % providers.length;
    this.config.dns.activeProviderIndex = nextIdx;
    this.config.dns.lastRotatedAt = new Date().toISOString();
    if (this.onUpdate) {
      this.onUpdate(this.config);
    }
    return providers[nextIdx];
  }

  async testDoH(domain = 'example.com') {
    const provider = this.getActiveProvider();
    try {
      const url = `${provider.url}?name=${encodeURIComponent(domain)}&type=A`;
      const res = await fetch(url, {
        headers: { 'Accept': 'application/dns-json' }
      });
      if (!res.ok) {
        return { ok: false, provider: provider.name, error: `HTTP ${res.status}` };
      }
      const data = await res.json();
      const answers = (data.Answer || []).map(a => a.data);
      return {
        ok: true,
        provider: provider.name,
        ip: provider.ip,
        domain,
        answers,
        testedAt: new Date().toISOString()
      };
    } catch (err) {
      return { ok: false, provider: provider.name, error: err.message };
    }
  }
}
