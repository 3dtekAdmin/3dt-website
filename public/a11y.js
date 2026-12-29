/**
 * Third Dimension Tek — Site-Wide Accessibility Bar (A+ Text Size & High Contrast)
 * + Lightweight PWA Service Worker Registration
 */
(() => {
  const LS_SIZE = 'tdt_a11y_size'; // 'normal' | 'lg' | 'xl'
  const LS_HC = 'tdt_a11y_hc';     // '0' | '1'

  function getPrefs() {
    try {
      return {
        size: localStorage.getItem(LS_SIZE) || 'normal',
        hc: localStorage.getItem(LS_HC) === '1'
      };
    } catch {
      return { size: 'normal', hc: false };
    }
  }

  function applyPrefs(prefs) {
    const html = document.documentElement;
    html.classList.remove('tdt-text-lg', 'tdt-text-xl', 'tdt-hc');
    if (prefs.size === 'lg') html.classList.add('tdt-text-lg');
    if (prefs.size === 'xl') html.classList.add('tdt-text-xl');
    if (prefs.hc) html.classList.add('tdt-hc');
  }

  function savePrefs(prefs) {
    try {
      localStorage.setItem(LS_SIZE, prefs.size);
      localStorage.setItem(LS_HC, prefs.hc ? '1' : '0');
    } catch {
      /* ignore storage errors */
    }
    applyPrefs(prefs);
    window.dispatchEvent(new CustomEvent('tdt:a11y-changed', { detail: prefs }));
  }

  // Apply immediately before paint
  applyPrefs(getPrefs());

  window.TDT_A11Y = {
    get: getPrefs,
    setSize(size) {
      const p = getPrefs();
      p.size = ['normal', 'lg', 'xl'].includes(size) ? size : 'normal';
      savePrefs(p);
    },
    setHighContrast(enabled) {
      const p = getPrefs();
      p.hc = Boolean(enabled);
      savePrefs(p);
    }
  };

  function mountToolbar() {
    if (document.getElementById('tdtA11yFab')) return;
    const isAppPage = window.location.pathname === '/app' || window.location.pathname === '/app.html';

    const wrap = document.createElement('div');
    wrap.className = 'a11y-dock';
    wrap.innerHTML = `
      <div class="a11y-panel" id="tdtA11yPanel" role="dialog" aria-label="Text Size and Reading Options" hidden>
        <div class="a11y-panel-head">
          <strong>Easy Read &amp; Text Size</strong>
          <button type="button" class="a11y-close" id="tdtA11yClose" aria-label="Close">&times;</button>
        </div>
        <div class="a11y-group">
          <span class="a11y-label">TEXT SIZE</span>
          <div class="a11y-btn-row">
            <button type="button" class="a11y-opt" data-a11y-size="normal">Normal</button>
            <button type="button" class="a11y-opt" data-a11y-size="lg">Large A+</button>
            <button type="button" class="a11y-opt" data-a11y-size="xl">Extra Big A++</button>
          </div>
        </div>
        <div class="a11y-group">
          <span class="a11y-label">HIGH CONTRAST</span>
          <button type="button" class="a11y-opt a11y-full" id="tdtA11yHcBtn">High Contrast: OFF</button>
        </div>
        ${!isAppPage ? `<a href="/app" class="a11y-app-link">Open Big-Button Web App &rarr;</a>` : ''}
      </div>
      <button type="button" class="a11y-fab" id="tdtA11yFab" aria-expanded="false" aria-controls="tdtA11yPanel" title="Make text larger or switch to High Contrast">
        <span class="a11y-fab-icon" aria-hidden="true">A+</span>
        <span>Easy Read</span>
      </button>
    `;

    document.body.appendChild(wrap);

    const fab = document.getElementById('tdtA11yFab');
    const panel = document.getElementById('tdtA11yPanel');
    const closeBtn = document.getElementById('tdtA11yClose');
    const hcBtn = document.getElementById('tdtA11yHcBtn');

    function syncUi() {
      const p = getPrefs();
      panel.querySelectorAll('[data-a11y-size]').forEach((b) => {
        b.classList.toggle('active', b.dataset.a11ySize === p.size);
      });
      hcBtn.classList.toggle('active', p.hc);
      hcBtn.textContent = p.hc ? 'High Contrast: ON' : 'High Contrast: OFF';
    }

    fab.addEventListener('click', () => {
      const open = panel.hasAttribute('hidden');
      panel.toggleAttribute('hidden', !open);
      fab.setAttribute('aria-expanded', String(open));
      if (open) syncUi();
    });

    closeBtn.addEventListener('click', () => {
      panel.setAttribute('hidden', '');
      fab.setAttribute('aria-expanded', 'false');
    });

    panel.querySelectorAll('[data-a11y-size]').forEach((b) => {
      b.addEventListener('click', () => {
        window.TDT_A11Y.setSize(b.dataset.a11ySize);
        syncUi();
      });
    });

    hcBtn.addEventListener('click', () => {
      window.TDT_A11Y.setHighContrast(!getPrefs().hc);
      syncUi();
    });

    window.addEventListener('tdt:a11y-changed', syncUi);
    syncUi();
  }

  document.addEventListener('DOMContentLoaded', () => {
    const curYear = String(new Date().getFullYear());
    document.querySelectorAll('#year, #wizYear, #guidesYear, .js-year').forEach((el) => {
      el.textContent = curYear;
    });
    mountToolbar();
    if ('serviceWorker' in navigator && window.location.protocol === 'https:') {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    }
  });
})();
