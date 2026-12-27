/**
 * Third Dimension Tek — Explicit Cloudflare Turnstile Widget Controller
 * Renders dark-themed Managed widgets explicitly and resets single-use tokens cleanly.
 */
(() => {
  const SITEKEY = '0x4AAAAAAHERxUnJhJk7XdBt';
  const registry = new Map(); // containerId -> { action, widgetId }
  let apiReady = false;

  function mountWidget(containerId, entry) {
    if (!apiReady || !window.turnstile) return;
    if (entry.widgetId !== undefined) return;
    const el = document.getElementById(containerId);
    if (!el) return;
    try {
      entry.widgetId = window.turnstile.render(el, {
        sitekey: SITEKEY,
        action: entry.action,
        theme: 'dark'
      });
    } catch {
      /* ignore duplicate mount */
    }
  }

  window.onTdtTurnstileLoad = () => {
    apiReady = true;
    registry.forEach((entry, containerId) => mountWidget(containerId, entry));
  };

  window.TDT_TURNSTILE = {
    register(containerId, action) {
      if (!registry.has(containerId)) {
        registry.set(containerId, { action, widgetId: undefined });
      }
      if (window.turnstile) apiReady = true;
      mountWidget(containerId, registry.get(containerId));
    },
    getToken(containerId) {
      const entry = registry.get(containerId);
      if (entry && entry.widgetId !== undefined && window.turnstile) {
        try {
          return window.turnstile.getResponse(entry.widgetId) || '';
        } catch {
          return '';
        }
      }
      const el = document.getElementById(containerId);
      const hiddenInp = el ? el.querySelector('input[name="cf-turnstile-response"]') : null;
      return hiddenInp ? hiddenInp.value.trim() : '';
    },
    reset(containerId) {
      const entry = registry.get(containerId);
      if (entry && entry.widgetId !== undefined && window.turnstile) {
        try {
          window.turnstile.reset(entry.widgetId);
        } catch {
          /* ignore */
        }
      }
    }
  };

  document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('[data-tdt-turnstile]').forEach((el) => {
      if (!el.id) return;
      window.TDT_TURNSTILE.register(el.id, el.dataset.tdtTurnstile || 'intake_home');
    });
  });
})();
