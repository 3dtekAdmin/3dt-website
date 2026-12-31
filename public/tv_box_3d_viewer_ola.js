(function () {
  'use strict';

  // =========================================================================
  // 1. PRE-FAB CUSTOMER QUOTE CONFIG (Edit this block to clone for any client)
  // =========================================================================
  const PREFAB_QUOTE_CONFIG = {
    quoteId: '3DT-OLA-TVBOX',
    customerName: 'Ola',
    projectTitle: 'Protective TV Box',
    projectSubtitle: 'Protective TV Box · Preview & Quote',
    estimatedCompletion: 'about 3 days after deposit is submitted (drop-off included)',
    depositPercent: 50,
    currency: 'CAD',
    etransferEmail: 'contact@thirddimensiontek.ca',
    businessName: 'Third Dimension Tek',
    businessCity: 'London, ON',
    businessPhone: '(226) 884-8673',
    businessWebsite: 'thirddimensiontek.ca',
    notifyEndpoint: '/api/quote-accept',
    storageKey: '3dt_quote_prefab_ola_v1',
    quotes: {
      dresser_painted: {
        title: 'On-Dresser Box · Painted',
        shortLabel: 'On-Dresser Painted',
        desc: 'Rests securely on top of your dresser with raised feet for cooling airflow and cord routing. Internal steel bracket supports your TV safely with minimal wall contact. Finished in two smooth coats of satin black enamel.',
        rows: [
          ['Materials & Hardware', '$255.60'],
          ['Sourcing & Layout (1.0 hr)', '$50.00'],
          ['Fabrication & Assembly (4.5 hr)', '$225.00'],
          ['Prep & Satin Finish (1.5 hr)', '$75.00'],
          ['TV Mounting & Setup (2.5 hr)', '$125.00']
        ],
        subtotal: '$730.60',
        credit: '-$237.50',
        total: '$493.10',
        totalNum: 493.10
      },
      dresser_natural: {
        title: 'On-Dresser Box · Non-Painted',
        shortLabel: 'On-Dresser Non-Painted',
        desc: 'Rests securely on top of your dresser with raised feet for cooling airflow and cord routing. Internal steel bracket supports your TV safely with minimal wall contact. Delivered cleanly sanded in natural unfinished wood.',
        rows: [
          ['Materials & Hardware', '$225.60'],
          ['Sourcing & Layout (1.0 hr)', '$50.00'],
          ['Fabrication & Assembly (4.5 hr)', '$225.00'],
          ['TV Mounting & Setup (2.5 hr)', '$125.00']
        ],
        subtotal: '$625.60',
        credit: '-$200.00',
        total: '$425.60',
        totalNum: 425.60
      },
      wall_painted: {
        title: 'Wall-Mount Hinged · Painted',
        shortLabel: 'Wall-Mount Painted',
        desc: 'Slim floating enclosure mounted flush to your wall with a left-hinged front door and keyed lock for quick owner access. Finished in two durable coats of satin black enamel.',
        rows: [
          ['Materials & Hardware', '$379.18'],
          ['Sourcing & Layout (1.5 hr)', '$75.00'],
          ['Fabrication & Assembly (5.5 hr)', '$275.00'],
          ['Prep & Satin Finish (2.0 hr)', '$100.00'],
          ['Wall Mounting & Install (3.0 hr)', '$150.00']
        ],
        subtotal: '$979.18',
        credit: '-$300.00',
        total: '$679.18',
        totalNum: 679.18
      },
      wall_natural: {
        title: 'Wall-Mount Hinged · Non-Painted',
        shortLabel: 'Wall-Mount Non-Painted',
        desc: 'Slim floating enclosure mounted flush to your wall with a left-hinged front door and keyed lock for quick owner access. Delivered cleanly sanded in natural unfinished wood.',
        rows: [
          ['Materials & Hardware', '$343.22'],
          ['Sourcing & Layout (1.5 hr)', '$75.00'],
          ['Fabrication & Assembly (5.5 hr)', '$275.00'],
          ['Wall Mounting & Install (3.0 hr)', '$150.00']
        ],
        subtotal: '$843.22',
        credit: '-$250.00',
        total: '$593.22',
        totalNum: 593.22
      }
    }
  };

  const state = {
    tab: 'preview',        // 'preview' | 'quote'
    design: 'dresser',     // 'dresser' | 'wall'
    finish: 'painted',     // 'painted' | 'natural'
    openFront: false,
    openAnim: 0,
    showRoom: true,
    selectedPart: null,
    selectedPoint: null
  };

  function defaultAcceptState() {
    return {
      stage: 'review',     // 'review' | 'etransfer' | 'sent'
      signerName: PREFAB_QUOTE_CONFIG.customerName,
      note: '',
      acceptedAt: '',
      sentAt: '',
      ref: '',
      notified: false,
      ticketId: '',
      offlinePreview: false,
      snapshot: null
    };
  }

  function loadAcceptState() {
    const base = defaultAcceptState();
    try {
      const raw = window.localStorage.getItem(PREFAB_QUOTE_CONFIG.storageKey);
      if (!raw) return base;
      const saved = JSON.parse(raw);
      if (!saved || typeof saved !== 'object') return base;
      if (saved.design === 'dresser' || saved.design === 'wall') state.design = saved.design;
      if (saved.finish === 'painted' || saved.finish === 'natural') state.finish = saved.finish;
      return {
        stage: (saved.stage === 'etransfer' || saved.stage === 'sent') ? saved.stage : 'review',
        signerName: String(saved.signerName || PREFAB_QUOTE_CONFIG.customerName).slice(0, 120),
        note: String(saved.note || '').slice(0, 400),
        acceptedAt: String(saved.acceptedAt || ''),
        sentAt: String(saved.sentAt || ''),
        ref: String(saved.ref || '').slice(0, 160),
        notified: Boolean(saved.notified),
        ticketId: String(saved.ticketId || ''),
        offlinePreview: Boolean(saved.offlinePreview),
        snapshot: (saved.snapshot && typeof saved.snapshot === 'object') ? saved.snapshot : null
      };
    } catch (err) {
      return base;
    }
  }

  function saveAcceptState() {
    try {
      window.localStorage.setItem(PREFAB_QUOTE_CONFIG.storageKey, JSON.stringify({
        stage: acceptState.stage,
        signerName: acceptState.signerName,
        note: acceptState.note,
        acceptedAt: acceptState.acceptedAt,
        sentAt: acceptState.sentAt,
        ref: acceptState.ref,
        notified: acceptState.notified,
        ticketId: acceptState.ticketId,
        offlinePreview: acceptState.offlinePreview,
        snapshot: acceptState.snapshot,
        design: state.design,
        finish: state.finish
      }));
    } catch (err) {
      // Ignore storage errors in private browsing or sandboxed contexts
    }
  }

  const acceptState = loadAcceptState();

  // =========================================================================
  // 2. MATRIX & VECTOR MATH
  // =========================================================================
  const M4 = {
    identity() {
      const m = new Float32Array(16);
      m[0] = m[5] = m[10] = m[15] = 1;
      return m;
    },
    multiply(a, b) {
      const out = new Float32Array(16);
      for (let i = 0; i < 4; i++) {
        const ai0 = a[i], ai1 = a[i + 4], ai2 = a[i + 8], ai3 = a[i + 12];
        out[i]      = ai0 * b[0]  + ai1 * b[1]  + ai2 * b[2]  + ai3 * b[3];
        out[i + 4]  = ai0 * b[4]  + ai1 * b[5]  + ai2 * b[6]  + ai3 * b[7];
        out[i + 8]  = ai0 * b[8]  + ai1 * b[9]  + ai2 * b[10] + ai3 * b[11];
        out[i + 12] = ai0 * b[12] + ai1 * b[13] + ai2 * b[14] + ai3 * b[15];
      }
      return out;
    },
    perspective(fovy, aspect, near, far) {
      const f = 1.0 / Math.tan(fovy * 0.5);
      const nf = 1.0 / (near - far);
      const m = new Float32Array(16);
      m[0] = f / aspect;
      m[5] = f;
      m[10] = (far + near) * nf;
      m[11] = -1;
      m[14] = (2 * far * near) * nf;
      return m;
    },
    lookAt(eye, target, up) {
      let zx = eye[0] - target[0], zy = eye[1] - target[1], zz = eye[2] - target[2];
      let len = Math.hypot(zx, zy, zz) || 1;
      zx /= len; zy /= len; zz /= len;
      let xx = up[1] * zz - up[2] * zy;
      let xy = up[2] * zx - up[0] * zz;
      let xz = up[0] * zy - up[1] * zx;
      len = Math.hypot(xx, xy, xz);
      if (len < 1e-6) { xx = 1; xy = 0; xz = 0; }
      else { xx /= len; xy /= len; xz /= len; }
      const yx = zy * xz - zz * xy;
      const yy = zz * xx - zx * xz;
      const yz = zx * xy - zy * xx;
      const m = new Float32Array(16);
      m[0] = xx; m[4] = xy; m[8]  = xz; m[12] = -(xx * eye[0] + xy * eye[1] + xz * eye[2]);
      m[1] = yx; m[5] = yy; m[9]  = yz; m[13] = -(yx * eye[0] + yy * eye[1] + yz * eye[2]);
      m[2] = zx; m[6] = zy; m[10] = zz; m[14] = -(zx * eye[0] + zy * eye[1] + zz * eye[2]);
      m[15] = 1;
      return m;
    },
    translate(tx, ty, tz) {
      const m = M4.identity();
      m[12] = tx; m[13] = ty; m[14] = tz;
      return m;
    },
    rotateY(rad) {
      const m = M4.identity();
      const c = Math.cos(rad), s = Math.sin(rad);
      m[0] = c; m[2] = -s; m[8] = s; m[10] = c;
      return m;
    },
    transformPoint(m, p) {
      const x = p[0], y = p[1], z = p[2];
      const w = m[3] * x + m[7] * y + m[11] * z + m[15];
      return [
        (m[0] * x + m[4] * y + m[8]  * z + m[12]) / (w || 1),
        (m[1] * x + m[5] * y + m[9]  * z + m[13]) / (w || 1),
        (m[2] * x + m[6] * y + m[10] * z + m[14]) / (w || 1),
        w
      ];
    },
    invert(m) {
      const inv = new Float32Array(16);
      inv[0] = m[5]*m[10]*m[15] - m[5]*m[11]*m[14] - m[9]*m[6]*m[15] + m[9]*m[7]*m[14] + m[13]*m[6]*m[11] - m[13]*m[7]*m[10];
      inv[4] = -m[4]*m[10]*m[15] + m[4]*m[11]*m[14] + m[8]*m[6]*m[15] - m[8]*m[7]*m[14] - m[12]*m[6]*m[11] + m[12]*m[7]*m[10];
      inv[8] = m[4]*m[9]*m[15] - m[4]*m[11]*m[13] - m[8]*m[5]*m[15] + m[8]*m[7]*m[13] + m[12]*m[5]*m[11] - m[12]*m[7]*m[9];
      inv[12] = -m[4]*m[9]*m[14] + m[4]*m[10]*m[13] + m[8]*m[5]*m[14] - m[8]*m[6]*m[13] - m[12]*m[5]*m[10] + m[12]*m[6]*m[9];
      inv[1] = -m[1]*m[10]*m[15] + m[1]*m[11]*m[14] + m[9]*m[2]*m[15] - m[9]*m[3]*m[14] - m[13]*m[2]*m[11] + m[13]*m[3]*m[10];
      inv[5] = m[0]*m[10]*m[15] - m[0]*m[11]*m[14] - m[8]*m[2]*m[15] + m[8]*m[3]*m[14] + m[12]*m[2]*m[11] - m[12]*m[3]*m[10];
      inv[9] = -m[0]*m[9]*m[15] + m[0]*m[11]*m[13] + m[8]*m[1]*m[15] - m[8]*m[3]*m[13] - m[12]*m[1]*m[11] + m[12]*m[3]*m[9];
      inv[13] = m[0]*m[9]*m[14] - m[0]*m[10]*m[13] - m[8]*m[1]*m[14] + m[8]*m[2]*m[13] + m[12]*m[1]*m[10] - m[12]*m[2]*m[9];
      inv[2] = m[1]*m[6]*m[15] - m[1]*m[7]*m[14] - m[5]*m[2]*m[15] + m[5]*m[3]*m[14] + m[13]*m[2]*m[7] - m[13]*m[3]*m[6];
      inv[6] = -m[0]*m[6]*m[15] + m[0]*m[7]*m[14] + m[4]*m[2]*m[15] - m[4]*m[3]*m[14] - m[12]*m[2]*m[7] + m[12]*m[3]*m[6];
      inv[10] = m[0]*m[5]*m[15] - m[0]*m[7]*m[13] - m[4]*m[1]*m[15] + m[4]*m[3]*m[13] + m[12]*m[1]*m[7] - m[12]*m[3]*m[5];
      inv[14] = -m[0]*m[5]*m[14] + m[0]*m[6]*m[13] + m[4]*m[1]*m[14] - m[4]*m[2]*m[13] - m[12]*m[1]*m[6] + m[12]*m[2]*m[5];
      inv[3] = -m[1]*m[6]*m[11] + m[1]*m[7]*m[10] + m[5]*m[2]*m[11] - m[5]*m[3]*m[10] - m[9]*m[2]*m[7] + m[9]*m[3]*m[6];
      inv[7] = m[0]*m[6]*m[11] - m[0]*m[7]*m[10] - m[4]*m[2]*m[11] + m[4]*m[3]*m[10] + m[8]*m[2]*m[7] - m[8]*m[3]*m[6];
      inv[11] = -m[0]*m[5]*m[11] + m[0]*m[7]*m[9] + m[4]*m[1]*m[11] - m[4]*m[3]*m[9] - m[8]*m[1]*m[7] + m[8]*m[3]*m[5];
      inv[15] = m[0]*m[5]*m[10] - m[0]*m[6]*m[9] - m[4]*m[1]*m[10] + m[4]*m[2]*m[9] + m[8]*m[1]*m[6] - m[8]*m[2]*m[5];
      let det = m[0]*inv[0] + m[1]*inv[4] + m[2]*inv[8] + m[3]*inv[12];
      if (Math.abs(det) < 1e-10) return null;
      det = 1.0 / det;
      for (let i = 0; i < 16; i++) inv[i] *= det;
      return inv;
    },
    normalMatrix3(m) {
      const a00 = m[0], a01 = m[4], a02 = m[8];
      const a10 = m[1], a11 = m[5], a12 = m[9];
      const a20 = m[2], a21 = m[6], a22 = m[10];
      const b01 = a22 * a11 - a12 * a21;
      const b11 = -a22 * a10 + a12 * a20;
      const b21 = a21 * a10 - a11 * a20;
      let det = a00 * b01 + a01 * b11 + a02 * b21;
      if (Math.abs(det) < 1e-8) return new Float32Array([1,0,0, 0,1,0, 0,0,1]);
      det = 1.0 / det;
      return new Float32Array([
        b01 * det, b11 * det, b21 * det,
        (-a22 * a01 + a02 * a21) * det, (a22 * a00 - a02 * a20) * det, (-a21 * a00 + a01 * a20) * det,
        (a12 * a01 - a02 * a11) * det, (-a12 * a00 + a02 * a10) * det, (a11 * a00 - a01 * a10) * det
      ]);
    }
  };

  function vNorm(v) { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0]/l, v[1]/l, v[2]/l]; }
  function vCross(a, b) { return [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]]; }
  function vSub(a, b) { return [a[0]-b[0], a[1]-b[1], a[2]-b[2]]; }

  // =========================================================================
  // 3. UI WIRING (Tab Switch, Options, Finishes, Pre-Fab Accept + e-Transfer)
  // =========================================================================
  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('show'); }, 2600);
  }

  function formatMoney(num) {
    return '$' + (Number(num) || 0).toFixed(2);
  }

  function formatDisplayTime(iso) {
    if (!iso) return 'Just now';
    try {
      return new Date(iso).toLocaleString('en-CA', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit'
      });
    } catch (err) {
      return iso;
    }
  }

  function getActiveQuote() {
    const cfg = PREFAB_QUOTE_CONFIG;
    const key = state.design + '_' + state.finish;
    const q = cfg.quotes[key];
    const depPct = cfg.depositPercent;
    const remPct = Math.max(0, 100 - depPct);
    const depositNum = Math.round(q.totalNum * (depPct / 100) * 100) / 100;
    const remainingNum = Math.round((q.totalNum - depositNum) * 100) / 100;
    return {
      key: key,
      title: q.title,
      shortLabel: q.shortLabel,
      desc: q.desc,
      rows: q.rows,
      subtotal: q.subtotal,
      credit: q.credit,
      total: q.total,
      totalNum: q.totalNum,
      depPct: depPct,
      remPct: remPct,
      depositNum: depositNum,
      remainingNum: remainingNum,
      depositStr: formatMoney(depositNum),
      remainingStr: formatMoney(remainingNum),
      memo: cfg.customerName + ' - ' + q.shortLabel + ' Deposit'
    };
  }

  function hydrateBrandText() {
    const cfg = PREFAB_QUOTE_CONFIG;
    document.getElementById('brand-title').textContent = 'Prepared for ' + cfg.customerName;
    document.getElementById('brand-sub').textContent = cfg.projectSubtitle;
    document.getElementById('q-customer-title').textContent = 'Prepared for ' + cfg.customerName;
    document.getElementById('brand-foot').textContent = cfg.businessName + ' · ' + cfg.businessCity + ' · ' + cfg.businessWebsite;
    const nameInput = document.getElementById('accept-name');
    if (nameInput && acceptState.signerName) nameInput.value = acceptState.signerName;
    const noteInput = document.getElementById('accept-note');
    if (noteInput && acceptState.note) noteInput.value = acceptState.note;
  }

  function copyText(text, okMsg) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        function () { showToast(okMsg); },
        function () { fallbackCopy(text, okMsg); }
      );
    } else {
      fallbackCopy(text, okMsg);
    }
  }

  function fallbackCopy(text, okMsg) {
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      const copied = document.execCommand('copy');
      document.body.removeChild(ta);
      showToast(copied ? okMsg : 'Please copy the text manually.');
    } catch (err) {
      showToast('Please copy the text manually.');
    }
  }

  function buildMailtoFallback(info) {
    const cfg = PREFAB_QUOTE_CONFIG;
    const subject = 'e-Transfer Deposit Sent — ' + cfg.customerName + ' (' + info.optionTitle + ')';
    const bodyLines = [
      'Hi ' + cfg.businessName + ',',
      '',
      'I accepted my quote and sent the ' + info.depositPercent + '% Interac e-Transfer deposit.',
      'Quote ID: ' + cfg.quoteId,
      'Name: ' + info.signerName,
      'Option: ' + info.optionTitle,
      'Quote Total: ' + info.totalAmount + ' ' + cfg.currency,
      'Deposit Sent: ' + info.depositAmount + ' ' + cfg.currency,
      info.etransferRef ? 'Reference #: ' + info.etransferRef : '',
      info.note ? 'Note: ' + info.note : ''
    ].filter(Boolean);
    return 'mailto:' + encodeURIComponent(cfg.etransferEmail)
      + '?subject=' + encodeURIComponent(subject)
      + '&body=' + encodeURIComponent(bodyLines.join('\n'));
  }

  async function sendQuoteEvent(action, payload) {
    const cfg = PREFAB_QUOTE_CONFIG;
    if (window.location.protocol === 'file:') {
      return { ok: false, offlinePreview: true, ticketId: '' };
    }
    try {
      const res = await fetch(cfg.notifyEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: action,
          company_website: document.getElementById('accept-hp').value || '',
          quoteId: cfg.quoteId,
          customerName: cfg.customerName,
          signerName: payload.signerName,
          projectTitle: cfg.projectTitle,
          optionKey: payload.optionKey,
          optionTitle: payload.optionTitle,
          totalAmount: payload.totalAmount,
          depositPercent: payload.depositPercent,
          depositAmount: payload.depositAmount,
          remainingAmount: payload.remainingAmount,
          currency: cfg.currency,
          memo: payload.memo,
          etransferEmail: cfg.etransferEmail,
          etransferRef: payload.etransferRef || '',
          note: payload.note || '',
          pageUrl: window.location.href
        })
      });
      const data = await res.json().catch(function () { return {}; });
      if (!res.ok || !data.ok) {
        return { ok: false, offlinePreview: false, error: data.error || 'Request failed' };
      }
      return { ok: true, offlinePreview: false, ticketId: data.ticketId || '' };
    } catch (err) {
      return { ok: false, offlinePreview: false, error: String(err) };
    }
  }

  function renderAcceptFlow() {
    const cfg = PREFAB_QUOTE_CONFIG;
    const q = getActiveQuote();
    const stage = acceptState.stage;

    const pill1 = document.getElementById('step-pill-1');
    const pill2 = document.getElementById('step-pill-2');
    const pill3 = document.getElementById('step-pill-3');

    pill1.className = 'step-pill' + (stage === 'review' ? ' active' : ' done');
    pill2.className = 'step-pill' + (stage === 'etransfer' ? ' active' : (stage === 'sent' ? ' done' : ''));
    pill3.className = 'step-pill' + (stage === 'sent' ? ' active' : '');

    document.getElementById('stage-accept').classList.toggle('hidden', stage !== 'review');
    document.getElementById('stage-etransfer').classList.toggle('hidden', stage !== 'etransfer');
    document.getElementById('stage-confirmed').classList.toggle('hidden', stage !== 'sent');

    // Stage 1 copy
    document.getElementById('accept-selected-summary').textContent =
      q.title + ' · ' + q.total + ' total · ' + q.depositStr + ' deposit';
    document.getElementById('accept-check-text').textContent =
      'I accept this quote for the ' + q.title + ' at ' + q.total + ' ' + cfg.currency +
      ' and will send the ' + q.depPct + '% deposit (' + q.depositStr + ' ' + cfg.currency +
      ') via Interac e-Transfer to get started.';

    // Stage 2 copy
    document.getElementById('et-accepted-summary').textContent =
      q.title + ' · ' + q.depPct + '% deposit due: ' + q.depositStr + ' ' + cfg.currency;
    document.getElementById('et-email').textContent = cfg.etransferEmail;
    document.getElementById('et-amount-label').textContent = 'Exact ' + q.depPct + '% Deposit';
    document.getElementById('et-amount').textContent = q.depositStr + ' ' + cfg.currency;
    document.getElementById('et-memo').textContent = q.memo;
    document.getElementById('et-instructions').textContent =
      'Open your Canadian banking app, send a zero-fee Interac e-Transfer using the details above, then tap the button below so we can begin gathering materials right away.';

    // Stage 3 receipt (uses safe textContent / DOM nodes)
    if (stage === 'sent') {
      const snap = acceptState.snapshot || {
        optionTitle: q.title,
        totalAmount: q.total,
        depositPercent: q.depPct,
        depositAmount: q.depositStr,
        remainingAmount: q.remainingStr,
        signerName: acceptState.signerName || cfg.customerName,
        memo: q.memo
      };
      document.getElementById('conf-heading').textContent = 'Thank you, ' + (snap.signerName || cfg.customerName) + '!';

      const list = document.getElementById('conf-details');
      list.innerHTML = '';
      const entries = [
        ['Selected Option', snap.optionTitle],
        ['Quote Total', snap.totalAmount + ' ' + cfg.currency],
        [snap.depositPercent + '% Deposit Sent', snap.depositAmount + ' ' + cfg.currency],
        ['Remaining Balance on Delivery', snap.remainingAmount + ' ' + cfg.currency],
        ['Marked Sent', formatDisplayTime(acceptState.sentAt)]
      ];
      if (acceptState.ref) entries.push(['Sender / Reference #', acceptState.ref]);
      if (acceptState.ticketId) entries.push(['Reference Ticket', acceptState.ticketId]);
      if (acceptState.note) entries.push(['Your Note', acceptState.note]);

      entries.forEach(function (pair) {
        const li = document.createElement('li');
        const strong = document.createElement('strong');
        strong.textContent = pair[0] + ': ';
        li.appendChild(strong);
        li.appendChild(document.createTextNode(pair[1]));
        list.appendChild(li);
      });

      const statusEl = document.getElementById('conf-notify-status');
      const fallbackLink = document.getElementById('conf-fallback-link');
      if (acceptState.notified) {
        statusEl.textContent = cfg.businessName + ' has been notified! We will verify your e-Transfer and start gathering materials — your build will be finished ' + cfg.estimatedCompletion + '.';
        fallbackLink.classList.add('hidden');
      } else {
        statusEl.textContent = acceptState.offlinePreview
          ? 'Saved locally in preview mode. On the live website link, this automatically notifies ' + cfg.businessName + '.'
          : 'Your confirmation is saved on this device, though we could not reach the notification server automatically. Please send a quick email below or text us so we start right away.';
        fallbackLink.href = buildMailtoFallback({
          optionTitle: snap.optionTitle,
          totalAmount: snap.totalAmount,
          depositPercent: snap.depositPercent,
          depositAmount: snap.depositAmount,
          signerName: snap.signerName || cfg.customerName,
          etransferRef: acceptState.ref,
          note: acceptState.note
        });
        fallbackLink.classList.remove('hidden');
      }
    }
  }

  function updateQuoteUI() {
    const cfg = PREFAB_QUOTE_CONFIG;
    const q = getActiveQuote();
    document.getElementById('cta-total').textContent = q.total;
    document.getElementById('q-hero-total').textContent = q.total;
    document.getElementById('q-option-title').textContent = q.title;
    document.getElementById('q-option-desc').textContent = q.desc;
    document.getElementById('q-rows').innerHTML = q.rows
      .map(function (r) { return '<tr><td>' + r[0] + '</td><td class="num">' + r[1] + '</td></tr>'; })
      .join('');
    document.getElementById('q-subtotal').textContent = q.subtotal;
    document.getElementById('q-credit').textContent = q.credit;
    document.getElementById('q-total').textContent = q.total;

    document.getElementById('q-deposit-pct-lbl').textContent = q.depPct + '% Deposit to Start';
    document.getElementById('q-deposit-amt').textContent = q.depositStr + ' ' + cfg.currency;
    document.getElementById('q-remaining-pct-lbl').textContent = q.remPct + '% Remaining on Delivery';
    document.getElementById('q-remaining-amt').textContent = q.remainingStr + ' ' + cfg.currency;
    document.getElementById('q-completion-note').textContent = 'Due upon completion — finished ' + cfg.estimatedCompletion;

    renderAcceptFlow();
  }

  function clearPick() {
    state.selectedPart = null;
    state.selectedPoint = null;
    document.getElementById('pick-card').classList.add('hidden');
    document.getElementById('pick-pin').classList.add('hidden');
  }

  function setTab(tab) {
    state.tab = tab;
    document.getElementById('tab-preview').classList.toggle('active', tab === 'preview');
    document.getElementById('tab-quote').classList.toggle('active', tab === 'quote');
    document.getElementById('view-preview').classList.toggle('active', tab === 'preview');
    document.getElementById('view-quote').classList.toggle('active', tab === 'quote');
  }

  function syncControls() {
    document.querySelectorAll('.design-btn').forEach(function (b) {
      b.classList.toggle('active', b.dataset.design === state.design);
    });
    document.querySelectorAll('.finish-btn').forEach(function (b) {
      b.classList.toggle('active', b.dataset.finish === state.finish);
    });
    const openBtn = document.getElementById('btn-open');
    openBtn.classList.toggle('active', state.openFront);
    openBtn.textContent = state.design === 'dresser'
      ? (state.openFront ? 'Close Front' : 'Open Front')
      : (state.openFront ? 'Close Door' : 'Open Door');
    const roomBtn = document.getElementById('btn-room');
    roomBtn.classList.toggle('active', state.showRoom);
    roomBtn.textContent = state.showRoom ? 'Show Room' : 'Box Only';
    updateQuoteUI();
  }

  document.getElementById('tab-preview').addEventListener('click', function () { setTab('preview'); });
  document.getElementById('tab-quote').addEventListener('click', function () { setTab('quote'); });
  document.getElementById('btn-to-quote').addEventListener('click', function () { setTab('quote'); });
  document.getElementById('btn-back-preview').addEventListener('click', function () { setTab('preview'); });
  document.getElementById('btn-err-quote').addEventListener('click', function () { setTab('quote'); });
  document.getElementById('btn-print').addEventListener('click', function () { window.print(); });
  document.getElementById('btn-pick-close').addEventListener('click', clearPick);

  document.getElementById('accept-form').addEventListener('submit', function (e) {
    e.preventDefault();
    const signerName = document.getElementById('accept-name').value.trim();
    const note = document.getElementById('accept-note').value.trim();
    const checked = document.getElementById('accept-check').checked;
    if (!signerName || !checked) return;

    const q = getActiveQuote();
    acceptState.stage = 'etransfer';
    acceptState.signerName = signerName;
    acceptState.note = note;
    acceptState.acceptedAt = new Date().toISOString();
    acceptState.snapshot = {
      optionKey: q.key,
      optionTitle: q.title,
      totalAmount: q.total,
      depositPercent: q.depPct,
      depositAmount: q.depositStr,
      remainingAmount: q.remainingStr,
      signerName: signerName,
      memo: q.memo
    };
    saveAcceptState();
    renderAcceptFlow();
    document.getElementById('accept-panel').scrollIntoView({ behavior: 'smooth', block: 'start' });
    showToast('Quote accepted! Follow the e-Transfer details below.');

    // Non-blocking notification to Third Dimension Tek
    sendQuoteEvent('quote_accepted', {
      signerName: signerName,
      optionKey: q.key,
      optionTitle: q.title,
      totalAmount: q.total,
      depositPercent: q.depPct,
      depositAmount: q.depositStr,
      remainingAmount: q.remainingStr,
      memo: q.memo,
      note: note
    });
  });

  document.getElementById('btn-change-option').addEventListener('click', function () {
    acceptState.stage = 'review';
    saveAcceptState();
    renderAcceptFlow();
  });

  document.getElementById('btn-copy-email').addEventListener('click', function () {
    copyText(PREFAB_QUOTE_CONFIG.etransferEmail, 'e-Transfer email copied!');
  });

  document.getElementById('btn-copy-amount').addEventListener('click', function () {
    const q = getActiveQuote();
    copyText(q.depositNum.toFixed(2), q.depPct + '% deposit amount copied!');
  });

  document.getElementById('btn-copy-memo').addEventListener('click', function () {
    copyText(getActiveQuote().memo, 'Memo copied!');
  });

  document.getElementById('etransfer-form').addEventListener('submit', async function (e) {
    e.preventDefault();
    const btn = document.getElementById('btn-sent-etransfer');
    const ref = document.getElementById('et-ref').value.trim();
    const q = getActiveQuote();
    const snap = {
      optionKey: q.key,
      optionTitle: q.title,
      totalAmount: q.total,
      depositPercent: q.depPct,
      depositAmount: q.depositStr,
      remainingAmount: q.remainingStr,
      signerName: acceptState.signerName || PREFAB_QUOTE_CONFIG.customerName,
      memo: q.memo
    };

    btn.disabled = true;
    btn.textContent = 'Sending Confirmation...';

    const result = await sendQuoteEvent('etransfer_sent', {
      signerName: snap.signerName,
      optionKey: snap.optionKey,
      optionTitle: snap.optionTitle,
      totalAmount: snap.totalAmount,
      depositPercent: snap.depositPercent,
      depositAmount: snap.depositAmount,
      remainingAmount: snap.remainingAmount,
      memo: snap.memo,
      etransferRef: ref,
      note: acceptState.note
    });

    acceptState.stage = 'sent';
    acceptState.sentAt = new Date().toISOString();
    acceptState.ref = ref;
    acceptState.notified = Boolean(result.ok);
    acceptState.ticketId = result.ticketId || '';
    acceptState.offlinePreview = Boolean(result.offlinePreview);
    acceptState.snapshot = snap;
    saveAcceptState();

    btn.disabled = false;
    btn.textContent = "I\u2019ve Sent the e-Transfer \u2713";
    renderAcceptFlow();
    document.getElementById('accept-panel').scrollIntoView({ behavior: 'smooth', block: 'start' });
    showToast(result.ok ? 'Thank you! ' + PREFAB_QUOTE_CONFIG.businessName + ' has been notified.' : 'Saved! See confirmation details below.');
  });

  document.getElementById('btn-reset-accept').addEventListener('click', function () {
    try { window.localStorage.removeItem(PREFAB_QUOTE_CONFIG.storageKey); } catch (err) { /* ignore */ }
    const fresh = defaultAcceptState();
    acceptState.stage = fresh.stage;
    acceptState.signerName = fresh.signerName;
    acceptState.note = fresh.note;
    acceptState.acceptedAt = fresh.acceptedAt;
    acceptState.sentAt = fresh.sentAt;
    acceptState.ref = fresh.ref;
    acceptState.notified = fresh.notified;
    acceptState.ticketId = fresh.ticketId;
    acceptState.offlinePreview = fresh.offlinePreview;
    acceptState.snapshot = fresh.snapshot;
    document.getElementById('accept-name').value = PREFAB_QUOTE_CONFIG.customerName;
    document.getElementById('accept-note').value = '';
    document.getElementById('accept-check').checked = false;
    document.getElementById('et-ref').value = '';
    renderAcceptFlow();
  });

  hydrateBrandText();

  // Live whole-page sync with Ops Suite: whenever Jordan resets or updates the quote status in Ops,
  // clear stale localStorage state and re-render the entire quote page immediately.
  function applyResetToPreAccepted() {
    try { window.localStorage.removeItem(PREFAB_QUOTE_CONFIG.storageKey); } catch (err) { /* ignore */ }
    const fresh = defaultAcceptState();
    acceptState.stage = fresh.stage;
    acceptState.signerName = fresh.signerName;
    acceptState.note = fresh.note;
    acceptState.acceptedAt = fresh.acceptedAt;
    acceptState.sentAt = fresh.sentAt;
    acceptState.ref = fresh.ref;
    acceptState.notified = fresh.notified;
    acceptState.ticketId = fresh.ticketId;
    acceptState.offlinePreview = fresh.offlinePreview;
    acceptState.snapshot = fresh.snapshot;
    const nameEl = document.getElementById('accept-name');
    const noteEl = document.getElementById('accept-note');
    const chkEl = document.getElementById('accept-check');
    const refEl = document.getElementById('et-ref');
    if (nameEl) nameEl.value = PREFAB_QUOTE_CONFIG.customerName;
    if (noteEl) noteEl.value = '';
    if (chkEl) chkEl.checked = false;
    if (refEl) refEl.value = '';
    updateQuoteUI();
  }

  let lastSyncedSig = '';
  async function syncQuoteStatusFromOps() {
    if (document.hidden) return;
    if (window.location.protocol === 'file:') return;
    const activeTag = document.activeElement && document.activeElement.tagName;
    if (activeTag === 'INPUT' || activeTag === 'TEXTAREA') return;
    try {
      const res = await fetch(
        '/api/quote-status?quoteId=' + encodeURIComponent(PREFAB_QUOTE_CONFIG.quoteId) + '&page=tv_box_3d_viewer_ola.html',
        { cache: 'no-store' }
      );
      if (!res.ok) return;
      const data = await res.json();
      if (!data || !data.ok || !data.found) return;
      const sig = [data.quote_status, data.stage, data.approved_at, data.etransfer_reported_at, data.estimated_completion, data.deposit_percent, data.updated_at].join('|');
      if (sig === lastSyncedSig && !data.pre_accepted) return;
      lastSyncedSig = sig;

      if (data.estimated_completion) {
        PREFAB_QUOTE_CONFIG.estimatedCompletion = String(data.estimated_completion);
      }
      if (Number.isFinite(Number(data.deposit_percent)) && Number(data.deposit_percent) > 0) {
        PREFAB_QUOTE_CONFIG.depositPercent = Number(data.deposit_percent);
      }

      if (data.pre_accepted) {
        if (acceptState.stage !== 'review') {
          applyResetToPreAccepted();
          showToast('Quote reset — ready for fresh review.');
        } else {
          updateQuoteUI();
        }
      } else if (data.stage === 'sent' && acceptState.stage !== 'sent') {
        const q = getActiveQuote();
        acceptState.stage = 'sent';
        acceptState.signerName = data.approved_by_name || acceptState.signerName || PREFAB_QUOTE_CONFIG.customerName;
        acceptState.acceptedAt = data.approved_at || acceptState.acceptedAt || new Date().toISOString();
        acceptState.sentAt = data.etransfer_reported_at || acceptState.sentAt || new Date().toISOString();
        acceptState.ref = data.etransfer_ref || acceptState.ref || '';
        acceptState.notified = true;
        acceptState.snapshot = acceptState.snapshot || {
          optionKey: q.key, optionTitle: q.title, totalAmount: q.total,
          depositPercent: q.depPct, depositAmount: q.depositStr, remainingAmount: q.remainingStr,
          memo: q.memo, signerName: acceptState.signerName
        };
        saveAcceptState();
        updateQuoteUI();
      } else if (data.stage === 'etransfer' && acceptState.stage !== 'etransfer') {
        const q = getActiveQuote();
        acceptState.stage = 'etransfer';
        acceptState.signerName = data.approved_by_name || acceptState.signerName || PREFAB_QUOTE_CONFIG.customerName;
        acceptState.acceptedAt = data.approved_at || acceptState.acceptedAt || new Date().toISOString();
        acceptState.sentAt = '';
        acceptState.ref = '';
        acceptState.snapshot = acceptState.snapshot || {
          optionKey: q.key, optionTitle: q.title, totalAmount: q.total,
          depositPercent: q.depPct, depositAmount: q.depositStr, remainingAmount: q.remainingStr,
          memo: q.memo, signerName: acceptState.signerName
        };
        saveAcceptState();
        updateQuoteUI();
      } else {
        updateQuoteUI();
      }
    } catch (err) {
      // Ignore transient network errors
    }
  }

  syncQuoteStatusFromOps();
  document.addEventListener('visibilitychange', syncQuoteStatusFromOps);
  setInterval(syncQuoteStatusFromOps, 15000);

  document.querySelectorAll('.design-btn').forEach(function (b) {
    b.addEventListener('click', function () {
      state.design = b.dataset.design;
      clearPick();
      if (typeof resetCameraTarget === 'function') resetCameraTarget();
      syncControls();
    });
  });

  document.querySelectorAll('.finish-btn').forEach(function (b) {
    b.addEventListener('click', function () {
      state.finish = b.dataset.finish;
      syncControls();
    });
  });

  document.getElementById('btn-open').addEventListener('click', function () {
    state.openFront = !state.openFront;
    syncControls();
  });

  document.getElementById('btn-room').addEventListener('click', function () {
    state.showRoom = !state.showRoom;
    if (typeof resetCameraTarget === 'function') resetCameraTarget();
    syncControls();
  });

  syncControls();

  // =========================================================================
  // 4. WEBGL1 ENGINE
  // =========================================================================
  const canvas = document.getElementById('gl');
  const gl = canvas.getContext('webgl', { antialias: true, alpha: false });
  if (!gl) {
    document.getElementById('webgl-error').classList.remove('hidden');
    return;
  }

  function compileShader(type, src) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    return sh;
  }

  function createProgram(vs, fs) {
    const p = gl.createProgram();
    gl.attachShader(p, compileShader(gl.VERTEX_SHADER, vs));
    gl.attachShader(p, compileShader(gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(p);
    return p;
  }

  const surfVS = [
    'attribute vec3 aPos;',
    'attribute vec3 aNorm;',
    'attribute vec2 aUV;',
    'uniform mat4 uProj;',
    'uniform mat4 uView;',
    'uniform mat4 uModel;',
    'uniform mat3 uNormalMat;',
    'varying vec3 vNorm;',
    'varying vec3 vWorldPos;',
    'varying vec2 vUV;',
    'void main() {',
    '  vec4 wp = uModel * vec4(aPos, 1.0);',
    '  vWorldPos = wp.xyz;',
    '  vNorm = normalize(uNormalMat * aNorm);',
    '  vUV = aUV;',
    '  gl_Position = uProj * uView * wp;',
    '}'
  ].join('\n');

  const surfFS = [
    'precision mediump float;',
    'varying vec3 vNorm;',
    'varying vec3 vWorldPos;',
    'varying vec2 vUV;',
    'uniform vec3 uColor;',
    'uniform vec3 uEyePos;',
    'uniform sampler2D uTex;',
    'uniform float uHasTex;',
    'uniform float uAlpha;',
    'uniform float uShininess;',
    'uniform float uSpecStrength;',
    'uniform float uEmissive;',
    'uniform float uGlass;',
    'void main() {',
    '  vec3 N = normalize(vNorm);',
    '  if (!gl_FrontFacing) N = -N;',
    '  vec3 V = normalize(uEyePos - vWorldPos);',
    '  vec3 base = uHasTex > 0.5 ? texture2D(uTex, vUV).rgb * uColor : uColor;',
    '  vec3 keyDir = normalize(vec3(0.68, 0.72, 0.58));',
    '  vec3 fillDir = normalize(vec3(-0.65, 0.35, 0.38));',
    '  vec3 rimDir = normalize(vec3(-0.15, 0.55, -0.85));',
    '  float dKey = max(dot(N, keyDir), 0.0);',
    '  float dFill = max(dot(N, fillDir), 0.0);',
    '  float dRim = max(dot(N, rimDir), 0.0);',
    '  vec3 hemi = mix(vec3(0.42, 0.36, 0.30), vec3(0.95, 0.97, 1.0), 0.5 + 0.5 * N.y) * 0.38;',
    '  vec3 H = normalize(keyDir + V);',
    '  float spec = pow(max(dot(N, H), 0.0), uShininess) * uSpecStrength;',
    '  vec3 col = base * (hemi + vec3(1.0, 0.96, 0.89) * 0.72 * dKey + vec3(0.76, 0.85, 1.0) * 0.28 * dFill + vec3(0.88, 0.93, 1.0) * 0.16 * dRim) + vec3(spec);',
    '  if (uEmissive > 0.0) col = mix(col, base * (0.98 + spec * 0.15), uEmissive);',
    '  float a = uAlpha;',
    '  if (uGlass > 0.5) {',
    '    float fres = pow(1.0 - max(dot(N, V), 0.0), 3.0);',
    '    float sheen = smoothstep(0.68, 0.76, vUV.x * 0.75 + vUV.y * 0.45) * 0.12;',
    '    col += vec3(0.88, 0.95, 1.0) * (fres * 0.55 + sheen + spec * 0.8);',
    '    a = clamp(uAlpha + fres * 0.28 + sheen * 0.7 + spec * 0.38, 0.0, 0.62);',
    '  }',
    '  gl_FragColor = vec4(col, a);',
    '}'
  ].join('\n');

  const lineVS = [
    'attribute vec3 aPos;',
    'uniform mat4 uProj;',
    'uniform mat4 uView;',
    'uniform mat4 uModel;',
    'void main() { gl_Position = uProj * uView * uModel * vec4(aPos, 1.0); }'
  ].join('\n');

  const lineFS = [
    'precision mediump float;',
    'uniform vec3 uColor;',
    'uniform float uAlpha;',
    'void main() { gl_FragColor = vec4(uColor, uAlpha); }'
  ].join('\n');

  const surfProg = createProgram(surfVS, surfFS);
  const lineProg = createProgram(lineVS, lineFS);

  const sLoc = {
    aPos: gl.getAttribLocation(surfProg, 'aPos'),
    aNorm: gl.getAttribLocation(surfProg, 'aNorm'),
    aUV: gl.getAttribLocation(surfProg, 'aUV'),
    uProj: gl.getUniformLocation(surfProg, 'uProj'),
    uView: gl.getUniformLocation(surfProg, 'uView'),
    uModel: gl.getUniformLocation(surfProg, 'uModel'),
    uNormalMat: gl.getUniformLocation(surfProg, 'uNormalMat'),
    uColor: gl.getUniformLocation(surfProg, 'uColor'),
    uEyePos: gl.getUniformLocation(surfProg, 'uEyePos'),
    uTex: gl.getUniformLocation(surfProg, 'uTex'),
    uHasTex: gl.getUniformLocation(surfProg, 'uHasTex'),
    uAlpha: gl.getUniformLocation(surfProg, 'uAlpha'),
    uShininess: gl.getUniformLocation(surfProg, 'uShininess'),
    uSpecStrength: gl.getUniformLocation(surfProg, 'uSpecStrength'),
    uEmissive: gl.getUniformLocation(surfProg, 'uEmissive'),
    uGlass: gl.getUniformLocation(surfProg, 'uGlass')
  };

  const lLoc = {
    aPos: gl.getAttribLocation(lineProg, 'aPos'),
    uProj: gl.getUniformLocation(lineProg, 'uProj'),
    uView: gl.getUniformLocation(lineProg, 'uView'),
    uModel: gl.getUniformLocation(lineProg, 'uModel'),
    uColor: gl.getUniformLocation(lineProg, 'uColor'),
    uAlpha: gl.getUniformLocation(lineProg, 'uAlpha')
  };

  // =========================================================================
  // 5. PROCEDURAL TEXTURES
  // =========================================================================
  function rng(seed) {
    let s = seed >>> 0;
    return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  }

  function uploadTex(c, repeat) {
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.generateMipmap(gl.TEXTURE_2D);
    return tex;
  }

  function makeWoodTex(baseRGB, grainRGB, knots, seed, contrast) {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const ctx = c.getContext('2d');
    const r = rng(seed);
    ctx.fillStyle = 'rgb(' + baseRGB[0] + ',' + baseRGB[1] + ',' + baseRGB[2] + ')';
    ctx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y++) {
      const wave = Math.sin(y * 0.11) * 0.5 + Math.sin(y * 0.27 + 1.3) * 0.3 + (r() - 0.5) * 0.4;
      const a = Math.max(0, Math.min(1, (0.35 + wave * 0.35) * contrast));
      ctx.fillStyle = 'rgba(' + grainRGB[0] + ',' + grainRGB[1] + ',' + grainRGB[2] + ',' + a.toFixed(3) + ')';
      ctx.fillRect(0, y, 256, 1);
    }
    for (let i = 0; i < 360; i++) {
      const y = r() * 256, x = r() * 256, w = 18 + r() * 88;
      ctx.fillStyle = 'rgba(' + grainRGB[0] + ',' + grainRGB[1] + ',' + grainRGB[2] + ',' + (0.08 + r() * 0.15 * contrast).toFixed(3) + ')';
      ctx.fillRect(x, y, w, 1);
    }
    for (let k = 0; k < knots; k++) {
      const kx = 28 + r() * 200, ky = 28 + r() * 200, rx = 10 + r() * 12, ry = 4 + r() * 5;
      for (let ring = 4; ring >= 1; ring--) {
        ctx.beginPath();
        ctx.ellipse(kx, ky, rx * (ring / 3.2), ry * (ring / 3.2), 0, 0, Math.PI * 2);
        ctx.fillStyle = ring === 1
          ? 'rgba(' + Math.max(0, grainRGB[0]-32) + ',' + Math.max(0, grainRGB[1]-26) + ',' + Math.max(0, grainRGB[2]-22) + ',0.72)'
          : 'rgba(' + grainRGB[0] + ',' + grainRGB[1] + ',' + grainRGB[2] + ',' + (0.16 + (4 - ring) * 0.08).toFixed(2) + ')';
        ctx.fill();
      }
    }
    return uploadTex(c, true);
  }

  function makeOakFloorTex() {
    const c = document.createElement('canvas'); c.width = 512; c.height = 512;
    const ctx = c.getContext('2d'); const r = rng(441);
    for (let row = 0; row < 8; row++) {
      const off = (row % 2) * 180 + r() * 80;
      for (let col = -1; col < 3; col++) {
        const x = col * 256 + off, sh = (r() - 0.5) * 24;
        ctx.fillStyle = 'rgb(' + Math.round(166+sh) + ',' + Math.round(124+sh*0.8) + ',' + Math.round(80+sh*0.6) + ')';
        ctx.fillRect(x, row * 64, 256, 64);
        ctx.strokeStyle = 'rgba(72,48,26,0.4)';
        ctx.strokeRect(x + 0.5, row * 64 + 0.5, 255, 63);
      }
    }
    return uploadTex(c, true);
  }

  function makePlasterTex() {
    const c = document.createElement('canvas'); c.width = 256; c.height = 256;
    const ctx = c.getContext('2d'); const r = rng(908);
    ctx.fillStyle = '#e7e1d5'; ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 1200; i++) {
      ctx.fillStyle = r() > 0.5 ? 'rgba(255,251,244,0.03)' : 'rgba(192,184,168,0.03)';
      ctx.beginPath(); ctx.arc(r()*256, r()*256, 4 + r()*14, 0, Math.PI*2); ctx.fill();
    }
    return uploadTex(c, true);
  }

  function makeTVScreenTex() {
    const c = document.createElement('canvas'); c.width = 512; c.height = 288;
    const ctx = c.getContext('2d');
    const sky = ctx.createLinearGradient(0, 0, 0, 175);
    sky.addColorStop(0, '#1d4ed8'); sky.addColorStop(0.55, '#60a5fa'); sky.addColorStop(1, '#dbeafe');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, 512, 175);
    ctx.fillStyle = 'rgba(255,255,255,0.68)';
    [[105,54,48,14],[340,62,62,15],[240,86,44,10]].forEach(function (a) {
      ctx.beginPath(); ctx.ellipse(a[0], a[1], a[2], a[3], 0, 0, Math.PI*2); ctx.fill();
    });
    ctx.fillStyle = '#475569';
    ctx.beginPath();
    ctx.moveTo(0,175); ctx.lineTo(75,112); ctx.lineTo(150,145); ctx.lineTo(240,84);
    ctx.lineTo(320,134); ctx.lineTo(410,92); ctx.lineTo(512,140); ctx.lineTo(512,175);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#14532d'; ctx.beginPath(); ctx.moveTo(0,175);
    for (let x = 0; x <= 512; x += 12) ctx.lineTo(x, 152 + Math.sin(x * 0.03) * 8 + (x % 24 === 0 ? -12 : 4));
    ctx.lineTo(512,175); ctx.closePath(); ctx.fill();
    const lake = ctx.createLinearGradient(0, 175, 0, 288);
    lake.addColorStop(0, '#0284c7'); lake.addColorStop(0.5, '#0369a1'); lake.addColorStop(1, '#0f172a');
    ctx.fillStyle = lake; ctx.fillRect(0, 175, 512, 113);
    ctx.fillStyle = 'rgba(224,242,254,0.22)';
    const r = rng(31);
    for (let i = 0; i < 40; i++) ctx.fillRect(r()*480, 180 + r()*98, 22 + r()*60, 1.5);
    return uploadTex(c, false);
  }

  function makeWallArtTex() {
    const c = document.createElement('canvas'); c.width = 256; c.height = 320;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#f5f1ea'; ctx.fillRect(0, 0, 256, 320);
    ctx.fillStyle = '#d97757'; ctx.beginPath(); ctx.arc(138, 128, 56, 0, Math.PI*2); ctx.fill();
    ctx.fillStyle = '#1e3a5f'; ctx.beginPath(); ctx.arc(106, 200, 74, Math.PI, Math.PI*2); ctx.lineTo(180,268); ctx.lineTo(32,268); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#e2c290'; ctx.fillRect(142, 198, 82, 70);
    return uploadTex(c, false);
  }

  const textures = {
    painted: makeWoodTex([36, 39, 44], [18, 20, 23], 1, 11, 0.55),
    natural: makeWoodTex([216, 181, 134], [148, 102, 56], 4, 22, 0.85),
    oak: makeWoodTex([176, 130, 82], [116, 76, 39], 1, 44, 0.72),
    oakFloor: makeOakFloorTex(),
    plaster: makePlasterTex(),
    tvScreen: makeTVScreenTex(),
    wallArt: makeWallArtTex()
  };

  // =========================================================================
  // 6. GEOMETRY HELPERS (Exact Corner-Aligned Circular Vents)
  // =========================================================================
  function createMesh(data) {
    function mk(tgt, arr) {
      const b = gl.createBuffer();
      gl.bindBuffer(tgt, b);
      gl.bufferData(tgt, arr, gl.STATIC_DRAW);
      return b;
    }
    let minX = Infinity, minY = Infinity, minZ = Infinity;
    let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
    for (let i = 0; i < data.pos.length; i += 3) {
      const px = data.pos[i], py = data.pos[i+1], pz = data.pos[i+2];
      if (px < minX) minX = px; if (px > maxX) maxX = px;
      if (py < minY) minY = py; if (py > maxY) maxY = py;
      if (pz < minZ) minZ = pz; if (pz > maxZ) maxZ = pz;
    }
    return {
      posBuf: mk(gl.ARRAY_BUFFER, new Float32Array(data.pos)),
      normBuf: mk(gl.ARRAY_BUFFER, new Float32Array(data.norm)),
      uvBuf: mk(gl.ARRAY_BUFFER, new Float32Array(data.uv)),
      idxBuf: mk(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(data.idx)),
      wireBuf: mk(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(data.wire)),
      idxCount: data.idx.length,
      wireCount: data.wire.length,
      rawPos: data.pos,
      rawIdx: data.idx,
      bounds: [minX, minY, minZ, maxX, maxY, maxZ]
    };
  }

  function pushQuad(acc, p0, p1, p2, p3, n, u0, v0, u1, v1, addWire) {
    const b = acc.pos.length / 3;
    acc.pos.push(p0[0],p0[1],p0[2], p1[0],p1[1],p1[2], p2[0],p2[1],p2[2], p3[0],p3[1],p3[2]);
    acc.norm.push(n[0],n[1],n[2], n[0],n[1],n[2], n[0],n[1],n[2], n[0],n[1],n[2]);
    acc.uv.push(u0,v0, u1,v0, u1,v1, u0,v1);
    acc.idx.push(b, b+1, b+2, b, b+2, b+3);
    if (addWire) acc.wire.push(b, b+1, b+1, b+2, b+2, b+3, b+3, b);
  }

  function buildBox(cx, cy, cz, w, h, d, ux, uy) {
    const x0=cx-w/2, x1=cx+w/2, y0=cy-h/2, y1=cy+h/2, z0=cz-d/2, z1=cz+d/2;
    const sx = ux || 1, sy = uy || 1;
    const acc = { pos: [], norm: [], uv: [], idx: [], wire: [] };
    pushQuad(acc, [x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1], [0,0,1], 0,0, sx,sy, true);
    pushQuad(acc, [x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0], [0,0,-1], 0,0, sx,sy, true);
    pushQuad(acc, [x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1], [1,0,0], 0,0, sx,sy, true);
    pushQuad(acc, [x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0], [-1,0,0], 0,0, sx,sy, true);
    pushQuad(acc, [x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0], [0,1,0], 0,0, sx,sy, false);
    pushQuad(acc, [x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1], [0,-1,0], 0,0, sx,sy, false);
    return createMesh(acc);
  }

  function buildPerforatedBoard(cx, cy, cz, W, T, D, holes) {
    const acc = { pos: [], norm: [], uv: [], idx: [], wire: [] };
    const hx = W/2, hy = T/2, hz = D/2;
    const sorted = holes.slice().sort(function (a, b) { return a.x - b.x; });
    const xL = cx-hx, xR = cx+hx, yB = cy-hy, yT = cy+hy, zN = cz-hz, zF = cz+hz;
    pushQuad(acc, [xL,yB,zF],[xR,yB,zF],[xR,yT,zF],[xL,yT,zF], [0,0,1], 0,0, 2,0.4, true);
    pushQuad(acc, [xR,yB,zN],[xL,yB,zN],[xL,yT,zN],[xR,yT,zN], [0,0,-1], 0,0, 2,0.4, true);
    pushQuad(acc, [xR,yB,zF],[xR,yB,zN],[xR,yT,zN],[xR,yT,zF], [1,0,0], 0,0, 0.5,0.4, true);
    pushQuad(acc, [xL,yB,zN],[xL,yB,zF],[xL,yT,zF],[xL,yT,zN], [-1,0,0], 0,0, 0.5,0.4, true);

    const boundsX = [-hx];
    for (let i = 0; i < sorted.length - 1; i++) boundsX.push((sorted[i].x + sorted[i+1].x) * 0.5);
    boundsX.push(hx);
    const sub = 5;

    for (let i = 0; i < sorted.length; i++) {
      const h = sorted[i], x0 = boundsX[i], x1 = boundsX[i+1], z0 = -hz, z1 = hz;
      const corners = [[x1,z1],[x0,z1],[x0,z0],[x1,z0]];
      const angles = [
        Math.atan2(z1-h.z, x1-h.x),
        Math.atan2(z1-h.z, x0-h.x),
        Math.atan2(z0-h.z, x0-h.x) + Math.PI * 2,
        Math.atan2(z0-h.z, x1-h.x) + Math.PI * 2
      ];
      const inner = [], outer = [], pa = [];
      for (let q = 0; q < 4; q++) {
        const sa = angles[q], ea = q < 3 ? angles[q+1] : angles[0] + Math.PI * 2;
        for (let k = 0; k < sub; k++) {
          const a = sa + (k / sub) * (ea - sa);
          const dx = Math.cos(a), dz = Math.sin(a);
          inner.push([cx + h.x + dx * h.r, cz + h.z + dz * h.r]);
          pa.push(a);
          if (k === 0) outer.push([cx + corners[q][0], cz + corners[q][1]]);
          else if (q === 0) outer.push([cx + h.x + dx * ((z1 - h.z) / dz), cz + z1]);
          else if (q === 1) outer.push([cx + x0, cz + h.z + dz * ((x0 - h.x) / dx)]);
          else if (q === 2) outer.push([cx + h.x + dx * ((z0 - h.z) / dz), cz + z0]);
          else outer.push([cx + x1, cz + h.z + dz * ((x1 - h.x) / dx)]);
        }
      }
      const n = inner.length;
      for (let s = 0; s < n; s++) {
        const sn = (s + 1) % n, i0 = inner[s], i1 = inner[sn], o0 = outer[s], o1 = outer[sn];
        const bT = acc.pos.length / 3;
        acc.pos.push(i0[0],yT,i0[1], o0[0],yT,o0[1], o1[0],yT,o1[1], i1[0],yT,i1[1]);
        acc.norm.push(0,1,0, 0,1,0, 0,1,0, 0,1,0);
        acc.uv.push((i0[0]-xL)/W*2,(i0[1]-zN)/D, (o0[0]-xL)/W*2,(o0[1]-zN)/D, (o1[0]-xL)/W*2,(o1[1]-zN)/D, (i1[0]-xL)/W*2,(i1[1]-zN)/D);
        acc.idx.push(bT,bT+2,bT+1, bT,bT+3,bT+2);
        acc.wire.push(bT,bT+3);
        const bB = acc.pos.length / 3;
        acc.pos.push(i0[0],yB,i0[1], o0[0],yB,o0[1], o1[0],yB,o1[1], i1[0],yB,i1[1]);
        acc.norm.push(0,-1,0, 0,-1,0, 0,-1,0, 0,-1,0);
        acc.uv.push((i0[0]-xL)/W*2,(i0[1]-zN)/D, (o0[0]-xL)/W*2,(o0[1]-zN)/D, (o1[0]-xL)/W*2,(o1[1]-zN)/D, (i1[0]-xL)/W*2,(i1[1]-zN)/D);
        acc.idx.push(bB,bB+1,bB+2, bB,bB+2,bB+3);
        acc.wire.push(bB,bB+3);
        const bW = acc.pos.length / 3;
        const n0 = [-Math.cos(pa[s]),0,-Math.sin(pa[s])], n1 = [-Math.cos(pa[sn]),0,-Math.sin(pa[sn])];
        acc.pos.push(i0[0],yB,i0[1], i1[0],yB,i1[1], i1[0],yT,i1[1], i0[0],yT,i0[1]);
        acc.norm.push(n0[0],n0[1],n0[2], n1[0],n1[1],n1[2], n1[0],n1[1],n1[2], n0[0],n0[1],n0[2]);
        acc.uv.push(s/n,0, (s+1)/n,0, (s+1)/n,0.3, s/n,0.3);
        acc.idx.push(bW,bW+2,bW+1, bW,bW+3,bW+2);
      }
    }
    return createMesh(acc);
  }

  function buildCylinder(cx, cy, cz, r, h, axis, segs) {
    const n = segs || 14, hh = h / 2;
    const acc = { pos: [], norm: [], uv: [], idx: [], wire: [] };
    function tw(x, y, z) { return axis === 'z' ? [cx+x,cy+y,cz+z] : axis === 'x' ? [cx+z,cy+x,cz+y] : [cx+x,cy+z,cz+y]; }
    function nw(x, y, z) { return axis === 'z' ? [x,y,z] : axis === 'x' ? [z,x,y] : [x,z,y]; }
    for (let i = 0; i < n; i++) {
      const a0 = (i/n)*Math.PI*2, a1 = ((i+1)/n)*Math.PI*2;
      const p0 = tw(Math.cos(a0)*r,Math.sin(a0)*r,-hh), p1 = tw(Math.cos(a1)*r,Math.sin(a1)*r,-hh);
      const p2 = tw(Math.cos(a1)*r,Math.sin(a1)*r,hh),  p3 = tw(Math.cos(a0)*r,Math.sin(a0)*r,hh);
      const n0 = nw(Math.cos(a0),Math.sin(a0),0), n1 = nw(Math.cos(a1),Math.sin(a1),0);
      const b = acc.pos.length / 3;
      acc.pos.push(p0[0],p0[1],p0[2], p1[0],p1[1],p1[2], p2[0],p2[1],p2[2], p3[0],p3[1],p3[2]);
      acc.norm.push(n0[0],n0[1],n0[2], n1[0],n1[1],n1[2], n1[0],n1[1],n1[2], n0[0],n0[1],n0[2]);
      acc.uv.push(i/n,0, (i+1)/n,0, (i+1)/n,1, i/n,1);
      acc.idx.push(b,b+1,b+2, b,b+2,b+3);
      acc.wire.push(b,b+1, b+2,b+3);
      const c0 = acc.pos.length / 3, cn1 = nw(0,0,1), tH = tw(0,0,hh);
      acc.pos.push(tH[0],tH[1],tH[2], p3[0],p3[1],p3[2], p2[0],p2[1],p2[2]);
      acc.norm.push(cn1[0],cn1[1],cn1[2], cn1[0],cn1[1],cn1[2], cn1[0],cn1[1],cn1[2]);
      acc.uv.push(0.5,0.5, 0,0, 1,1);
      acc.idx.push(c0,c0+1,c0+2);
      const c1 = acc.pos.length / 3, cn0 = nw(0,0,-1), tL = tw(0,0,-hh);
      acc.pos.push(tL[0],tL[1],tL[2], p1[0],p1[1],p1[2], p0[0],p0[1],p0[2]);
      acc.norm.push(cn0[0],cn0[1],cn0[2], cn0[0],cn0[1],cn0[2], cn0[0],cn0[1],cn0[2]);
      acc.uv.push(0.5,0.5, 0,0, 1,1);
      acc.idx.push(c1,c1+1,c1+2);
    }
    return createMesh(acc);
  }

  function buildRing(cx, cy, cz, rOuter, rInner, h, segs) {
    const n = segs || 20, y0 = cy - h/2, y1 = cy + h/2;
    const acc = { pos: [], norm: [], uv: [], idx: [], wire: [] };
    for (let i = 0; i < n; i++) {
      const a0 = (i/n)*Math.PI*2, a1 = ((i+1)/n)*Math.PI*2;
      const c0 = Math.cos(a0), s0 = Math.sin(a0), c1 = Math.cos(a1), s1 = Math.sin(a1);
      let b = acc.pos.length / 3;
      acc.pos.push(cx+c0*rOuter,y0,cz+s0*rOuter, cx+c1*rOuter,y0,cz+s1*rOuter, cx+c1*rOuter,y1,cz+s1*rOuter, cx+c0*rOuter,y1,cz+s0*rOuter);
      acc.norm.push(c0,0,s0, c1,0,s1, c1,0,s1, c0,0,s0);
      acc.uv.push(0,0, 1,0, 1,1, 0,1);
      acc.idx.push(b,b+2,b+1, b,b+3,b+2);
      acc.wire.push(b,b+1, b+2,b+3);
      b = acc.pos.length / 3;
      acc.pos.push(cx+c0*rInner,y0,cz+s0*rInner, cx+c0*rOuter,y0,cz+s0*rOuter, cx+c1*rOuter,y0,cz+s1*rOuter, cx+c1*rInner,y0,cz+s1*rInner);
      acc.norm.push(0,-1,0, 0,-1,0, 0,-1,0, 0,-1,0);
      acc.uv.push(0,0, 1,0, 1,1, 0,1);
      acc.idx.push(b,b+1,b+2, b,b+2,b+3);
      b = acc.pos.length / 3;
      acc.pos.push(cx+c0*rInner,y1,cz+s0*rInner, cx+c1*rInner,y1,cz+s1*rInner, cx+c1*rOuter,y1,cz+s1*rOuter, cx+c0*rOuter,y1,cz+s0*rOuter);
      acc.norm.push(0,1,0, 0,1,0, 0,1,0, 0,1,0);
      acc.uv.push(0,0, 1,0, 1,1, 0,1);
      acc.idx.push(b,b+1,b+2, b,b+2,b+3);
    }
    return createMesh(acc);
  }

  function buildTube(pts, r, segs) {
    const n = segs || 8;
    const acc = { pos: [], norm: [], uv: [], idx: [], wire: [] };
    const rings = [];
    for (let i = 0; i < pts.length; i++) {
      const pPrev = pts[Math.max(0, i-1)], pNext = pts[Math.min(pts.length-1, i+1)];
      const T = vNorm(vSub(pNext, pPrev));
      const upRef = Math.abs(T[1]) > 0.9 ? [1,0,0] : [0,1,0];
      const B = vNorm(vCross(T, upRef)), N = vNorm(vCross(B, T));
      const ring = [];
      for (let s = 0; s < n; s++) {
        const a = (s/n)*Math.PI*2;
        const dx = Math.cos(a)*B[0] + Math.sin(a)*N[0];
        const dy = Math.cos(a)*B[1] + Math.sin(a)*N[1];
        const dz = Math.cos(a)*B[2] + Math.sin(a)*N[2];
        ring.push({ p: [pts[i][0]+dx*r, pts[i][1]+dy*r, pts[i][2]+dz*r], n: [dx,dy,dz] });
      }
      rings.push(ring);
    }
    for (let i = 0; i < rings.length - 1; i++) {
      for (let s = 0; s < n; s++) {
        const sn = (s+1) % n, a = rings[i][s], b = rings[i][sn], c = rings[i+1][sn], d = rings[i+1][s];
        const base = acc.pos.length / 3;
        acc.pos.push(a.p[0],a.p[1],a.p[2], b.p[0],b.p[1],b.p[2], c.p[0],c.p[1],c.p[2], d.p[0],d.p[1],d.p[2]);
        acc.norm.push(a.n[0],a.n[1],a.n[2], b.n[0],b.n[1],b.n[2], c.n[0],c.n[1],c.n[2], d.n[0],d.n[1],d.n[2]);
        acc.uv.push(0,0, 1,0, 1,1, 0,1);
        acc.idx.push(base,base+1,base+2, base,base+2,base+3);
        if (s % 2 === 0) acc.wire.push(base, base+3);
      }
    }
    return createMesh(acc);
  }

  // =========================================================================
  // 7. SCENE BUILDERS (Plain-English Labels — No Measurements Shown!)
  // =========================================================================
  function part(mesh, opts) {
    return Object.assign({
      mesh: mesh, color: [1,1,1], tex: null, alpha: 1, shiny: 24, spec: 0.12,
      emissive: 0, glass: false, group: 'static', role: 'box', meta: null
    }, opts || {});
  }

  function buildDresserDesign() {
    const list = [];
    const Z0 = 1.0, base = 32.0, footH = 1.5, yBot0 = base + footH;
    const T = 1.5, W = 43.5, inW = 40.5, inH = 24.5, D = 7.25, zC = Z0 + D/2;
    const yTop0 = yBot0 + T + inH, tvY = yBot0 + T + inH/2, tvZ = Z0 + 3.55;

    for (const fx of [-19.0, 19.0]) {
      for (const fz of [Z0 + 1.4, Z0 + D - 1.4]) {
        list.push(part(buildBox(fx, base + footH/2, fz, 5.2, footH, 2.2, 0.5, 0.3), {
          role: 'wood', meta: { title: 'Raised Corner Feet', detail: 'Lifts the enclosure cleanly off your dresser so cool air flows underneath and cords tuck away smoothly.' }
        }));
      }
    }

    const botHoles = [
      { x:-15, z:0.65, r:1 }, { x:-10, z:0.65, r:1 }, { x:-5, z:0.65, r:1 },
      { x:0, z:-1.55, r:1 },
      { x:5, z:0.65, r:1 }, { x:10, z:0.65, r:1 }, { x:15, z:0.65, r:1 }
    ];
    list.push(part(buildPerforatedBoard(0, yBot0 + T/2, zC, W, T, D, botHoles), {
      role: 'wood', meta: { title: 'Bottom Intake & Cord Panel', detail: 'Cool air enters through the underside vents to keep the TV healthy and speaker sound clear, with a centered opening for cords.' }
    }));

    const topHoles = [-15,-10,-5,0,5,10,15].map(function (x) { return { x:x, z:0, r:1 }; });
    list.push(part(buildPerforatedBoard(0, yTop0 + T/2, zC, W, T, D, topHoles), {
      role: 'wood', meta: { title: 'Top Cooling Panel', detail: 'Passive vent openings let warm air rise naturally straight out the top — quiet operation with no noisy fans needed.' }
    }));

    list.push(part(buildBox(-(inW/2+T/2), tvY, zC, T, inH, D, 0.5, 1.5), { role: 'wood', meta: { title: 'Solid Side Frame', detail: 'Sturdy wood walls shield the TV from bumps and support the internal TV mounting beams.' } }));
    list.push(part(buildBox( (inW/2+T/2), tvY, zC, T, inH, D, 0.5, 1.5), { role: 'wood', meta: { title: 'Solid Side Frame', detail: 'Sturdy wood walls shield the TV from bumps and support the internal TV mounting beams.' } }));

    list.push(part(buildBox(0, yBot0 + T + 6.2, Z0 + 0.75, inW, 3.5, 1.5, 1.6, 0.35), { role: 'wood', meta: { title: 'Internal TV Support Beam', detail: 'Carries your TV inside the enclosure itself so the heavy weight rests on your dresser instead of your wall.' } }));
    list.push(part(buildBox(0, yBot0 + T + 18.2, Z0 + 0.75, inW, 3.5, 1.5, 1.6, 0.35), { role: 'wood', meta: { title: 'Internal TV Support Beam', detail: 'Upper mounting rail paired with discreet rear anti-tip brackets for child safety.' } }));

    for (const bx of [-13.5, 13.5]) {
      const am = { title: 'Anti-Tip Safety Brackets', detail: 'Lightly anchors the top back edge to prevent tipping while leaving a breathing space behind the enclosure.' };
      list.push(part(buildBox(bx, yTop0 - 0.15, Z0/2, 1.1, 0.18, Z0 + 0.8), { color:[0.38,0.40,0.44], shiny:80, spec:0.55, meta: am }));
      list.push(part(buildBox(bx, yTop0 + 0.75, 0.1, 1.1, 1.7, 0.18), { color:[0.38,0.40,0.44], shiny:80, spec:0.55, meta: am }));
    }

    const vesaMeta = { title: 'Internal Steel TV Mount', detail: 'Fixed steel bracket bolted inside the box to keep the TV firmly centered behind the clear protective shield.' };
    list.push(part(buildBox(0, tvY, Z0 + 1.68, 17.5, 14.0, 0.36), { color:[0.16,0.18,0.21], shiny:70, spec:0.42, meta: vesaMeta }));
    for (const sx of [-7.5, 7.5]) list.push(part(buildBox(sx, tvY, Z0 + 2.15, 1.2, 15.2, 0.65), { color:[0.12,0.13,0.15], shiny:70, spec:0.42, meta: vesaMeta }));

    const tvMeta = { title: 'Your Television', detail: 'Hangs safely inside with generous cooling space all around and a cushioned air gap behind the clear shield.' };
    list.push(part(buildBox(0, tvY, tvZ, 38.0, 22.0, 2.2), { color:[0.09,0.10,0.12], shiny:55, spec:0.35, meta: tvMeta }));
    list.push(part(buildBox(0, tvY, tvZ + 1.13, 36.8, 20.8, 0.06), { color:[1,1,1], tex: textures.tvScreen, emissive: 0.88, shiny: 96, spec: 0.35, meta: tvMeta }));

    const bzZ = Z0 + D + 0.375;
    const bezMeta = { title: 'Removable Front Frame', detail: 'Secured around the perimeter with discreet flush fasteners so adults can open it for cleaning or TV swaps while keeping kids out.' };
    list.push(part(buildBox(0, yBot0 + 0.75, bzZ, W, 1.5, 0.75, 2, 0.2), { role:'wood', group:'front', meta: bezMeta }));
    list.push(part(buildBox(0, yTop0 + T - 0.75, bzZ, W, 1.5, 0.75, 2, 0.2), { role:'wood', group:'front', meta: bezMeta }));
    list.push(part(buildBox(-(inW/2+T/2), tvY, bzZ, T, inH, 0.75, 0.2, 1.5), { role:'wood', group:'front', meta: bezMeta }));
    list.push(part(buildBox( (inW/2+T/2), tvY, bzZ, T, inH, 0.75, 0.2, 1.5), { role:'wood', group:'front', meta: bezMeta }));

    [[-15,yBot0+0.75],[0,yBot0+0.75],[15,yBot0+0.75],[-15,yTop0+0.75],[0,yTop0+0.75],[15,yTop0+0.75],[-(inW/2+0.75),tvY],[inW/2+0.75,tvY]].forEach(function (sp) {
      list.push(part(buildCylinder(sp[0], sp[1], bzZ + 0.4, 0.24, 0.08, 'z', 10), {
        color:[0.14,0.14,0.16], shiny:90, spec:0.65, group:'front',
        meta: { title: 'Flush Security Fasteners', detail: 'Keeps the protective front panel tightly locked away from curious hands while remaining easy to remove with a driver.' }
      }));
    });

    list.push(part(buildBox(0, tvY, Z0 + D - 0.08, 41.2, 25.2, 0.14), {
      color:[0.80,0.92,0.99], alpha:0.16, shiny:140, spec:0.95, glass:true, group:'front',
      meta: { title: 'Shatterproof Clear Shield', detail: 'Impact-resistant clear panel protects your screen from toys, bumps, and thrown objects — TV remotes work right through it.' }
    }));

    const c1 = [[-2.5,tvY-7.5,tvZ-1.15],[-1,yBot0+2.5,Z0+3.05],[-0.25,yBot0-0.5,Z0+3.05],[-0.25,base+0.55,Z0+3.3],[4.5,base+0.35,Z0+6.5],[15,base+0.4,Z0+9.2],[23.5,base+1.0,Z0+9.5]];
    const c2 = [[2.5,tvY-7.5,tvZ-1.15],[0.6,yBot0+2.5,Z0+3.05],[0.25,yBot0-0.5,Z0+3.05],[0.35,base+0.45,Z0+2.5],[0.45,base+0.4,-0.1]];
    list.push(part(buildTube(c1, 0.22, 8), { color:[0.10,0.10,0.12], group:'env_dresser', meta: { title:'Device Cable Routing', detail:'HDMI & power cords route cleanly out the bottom opening directly to your console or streaming device.' } }));
    list.push(part(buildTube(c2, 0.20, 8), { color:[0.08,0.08,0.10], group:'env_dresser', meta: { title:'Power Cord Routing', detail:'Tucks straight down the back toward the wall outlet.' } }));

    return { parts: list, boxCenter: [0, (base + yTop0 + T) * 0.5, zC + 0.4], hingePivot: null };
  }

  function buildWallDesign() {
    const list = [];
    const yBot0 = 41.0, T = 0.75, W = 42.0, inW = 40.5, inH = 24.5, D = 7.25, zC = D / 2;
    const yTop0 = yBot0 + T + inH, tvY = yBot0 + T + inH / 2;

    const botHoles = [{x:-15,z:0.9,r:1},{x:-7,z:0.9,r:1},{x:0,z:-0.6,r:1},{x:7,z:0.9,r:1},{x:15,z:0.9,r:1}];
    list.push(part(buildPerforatedBoard(0, yBot0 + T/2, zC, W, T, D, botHoles), {
      role:'wood', meta: { title:'Bottom Intake & Cord Panel', detail:'Vents bring cool air inside while keeping TV sound clear, centered around a finished cord pass-through.' }
    }));
    list.push(part(buildRing(0, yBot0 + T/2, zC - 0.6, 1.22, 0.88, T + 0.22, 20), {
      color:[0.08,0.08,0.10], shiny:48, spec:0.35, meta: { title:'Finished Cable Grommet', detail:'Smooth protective ring keeps power and HDMI cords neat and snag-free.' }
    }));

    const topHoles = [-15,-7.5,0,7.5,15].map(function (x) { return { x:x, z:0.6, r:1 }; });
    list.push(part(buildPerforatedBoard(0, yTop0 + T/2, zC, W, T, D, topHoles), {
      role:'wood', meta: { title:'Top Cooling Panel', detail:'Allows warm air to escape naturally so your TV stays comfortable during long viewing sessions.' }
    }));

    list.push(part(buildBox(-(inW/2+T/2), tvY, zC, T, inH, D, 0.5, 1.5), { role:'wood', meta: { title:'Solid Side Frame', detail:'Reinforced side panels enclose and protect your TV cleanly against the wall.' } }));
    list.push(part(buildBox( (inW/2+T/2), tvY, zC, T, inH, D, 0.5, 1.5), { role:'wood', meta: { title:'Solid Side Frame', detail:'Reinforced side panels secure the keyed front door latch.' } }));

    list.push(part(buildBox(0, yTop0 - 1.75, 0.375, inW, 3.5, 0.75, 1.6, 0.3), { role:'wood', meta: { title:'Rear Mounting Strip', detail:'Anchors the upper floating enclosure solidly to wall framing.' } }));
    list.push(part(buildBox(0, yBot0 + T + 1.75, 0.375, inW, 3.5, 0.75, 1.6, 0.3), { role:'wood', meta: { title:'Rear Mounting Strip', detail:'Anchors the lower floating enclosure solidly to wall framing.' } }));

    const vesaMeta = { title:'Steel TV Wall Mount', detail:'Low-profile fixed bracket included with your installation.' };
    list.push(part(buildBox(0, tvY, 0.25, 17.5, 13.5, 0.5), { color:[0.16,0.18,0.21], shiny:70, spec:0.42, meta: vesaMeta }));
    for (const sx of [-7.5, 7.5]) list.push(part(buildBox(sx, tvY, 0.75, 1.2, 14.5, 0.65), { color:[0.12,0.13,0.15], shiny:70, spec:0.42, meta: vesaMeta }));

    const tvMeta = { title:'Your Television', detail:'Wall-mounted safely inside the protective enclosure with clear airflow all around.' };
    list.push(part(buildBox(0, tvY, 2.25, 38.0, 22.0, 2.3), { color:[0.09,0.10,0.12], shiny:55, spec:0.35, meta: tvMeta }));
    list.push(part(buildBox(0, tvY, 3.43, 36.8, 20.8, 0.06), { color:[1,1,1], tex: textures.tvScreen, emissive: 0.88, shiny: 96, spec: 0.35, meta: tvMeta }));

    for (const hy of [yBot0 + 4.5, yTop0 - 3.75]) {
      list.push(part(buildCylinder(-W/2 - 0.12, hy, D, 0.22, 2.1, 'y', 10), {
        color:[0.74,0.76,0.80], shiny:110, spec:0.85, meta: { title:'Tamper-Resistant Hinges', detail:'Non-removable pin hinges keep the door solidly mounted and secure.' }
      }));
    }

    const dZ = D + 0.375;
    const doorMeta = { title:'Hinged Front Door', detail:'Swings smoothly open from the left side whenever you need to dust or adjust your TV.' };
    list.push(part(buildBox(0, yBot0 + 0.75, dZ, W, 1.5, 0.75, 2, 0.2), { role:'wood', group:'front', meta: doorMeta }));
    list.push(part(buildBox(0, yTop0 + T - 0.75, dZ, W, 1.5, 0.75, 2, 0.2), { role:'wood', group:'front', meta: doorMeta }));
    list.push(part(buildBox(-(W/2-0.75), tvY, dZ, 1.5, 23.0, 0.75, 0.2, 1.4), { role:'wood', group:'front', meta: doorMeta }));
    list.push(part(buildBox( (W/2-0.75), tvY, dZ, 1.5, 23.0, 0.75, 0.2, 1.4), { role:'wood', group:'front', meta: doorMeta }));

    list.push(part(buildCylinder(W/2 - 0.75, tvY, dZ + 0.42, 0.42, 0.16, 'z', 14), {
      color:[0.78,0.80,0.84], shiny:120, spec:0.9, group:'front',
      meta: { title:'Keyed Cabinet Lock', detail:'Locks shut with a key so you control access while guests and kids stay safely out.' }
    }));

    list.push(part(buildBox(0, tvY, D - 0.06, 40.25, 24.0, 0.12), {
      color:[0.80,0.92,0.99], alpha:0.16, shiny:140, spec:0.95, glass:true, group:'front',
      meta: { title:'Shatterproof Clear Shield', detail:'Impact-resistant clear panel shields the screen from hits while allowing remotes to work right through it.' }
    }));

    const c1 = [[-1.5,tvY-7.5,1.6],[-0.25,yBot0+2.0,zC-0.6],[-0.25,34.5,zC-0.6],[6,32.5,6.2],[19,32.9,9.6]];
    const c2 = [[1.5,tvY-7.5,1.6],[0.25,yBot0+2.0,zC-0.6],[0.25,30.0,1.1],[0.25,22.0,0.35]];
    list.push(part(buildTube(c1, 0.22, 8), { color:[0.10,0.10,0.12], group:'env_dresser', meta: { title:'Device Cable Routing', detail:'HDMI & power cords route cleanly from the bottom grommet down to your console or outlet.' } }));
    list.push(part(buildTube(c2, 0.20, 8), { color:[0.08,0.08,0.10], group:'env_dresser', meta: { title:'Power Cord Routing', detail:'Drops neatly toward the wall outlet below.' } }));

    return { parts: list, boxCenter: [0, tvY, D * 0.5], hingePivot: [-W/2, tvY, D] };
  }

  function buildRoom() {
    const dresser = [], room = [];
    const oak = { tex: textures.oak, shiny: 22, spec: 0.14 };
    const oakD = { color: [0.88,0.86,0.84], tex: textures.oak, shiny: 20, spec: 0.12 };
    const brass = { color: [0.78,0.63,0.30], shiny: 95, spec: 0.72 };
    const dMeta = { title: 'Dresser Reference', detail: 'Shown to help visualize how the protective TV box looks in a real room.' };

    dresser.push(part(buildBox(0, 31.4, 10, 65.5, 1.2, 19.2, 2.2, 0.7), Object.assign({ group:'env_dresser', meta:dMeta }, oak)));
    dresser.push(part(buildBox(0, 17.65, 10, 64, 26.3, 18, 2.0, 1.2), Object.assign({ group:'env_dresser', meta:dMeta }, oakD)));
    for (const lx of [-29, 29]) for (const lz of [3.2, 16.8]) {
      dresser.push(part(buildBox(lx, 2.25, lz, 2.6, 4.5, 2.6, 0.4, 0.5), Object.assign({ group:'env_dresser', meta:dMeta }, oakD)));
    }
    for (const ry of [8.6, 17.4, 26.2]) for (const cx of [-15.2, 15.2]) {
      dresser.push(part(buildBox(cx, ry, 19.25, 28.6, 7.6, 0.65, 1.0, 0.4), Object.assign({ group:'env_dresser', meta:dMeta }, oak)));
      dresser.push(part(buildBox(cx, ry+0.2, 20.1, 5.2, 0.36, 0.36), Object.assign({ group:'env_dresser', meta:dMeta }, brass)));
    }

    const cMeta = { title: 'Console / Streaming Device', detail: 'Sits outside the locked box so devices and controllers stay easy to plug in and swap.' };
    dresser.push(part(buildBox(25.5, 33.15, 12.2, 9.6, 2.3, 8.2), { color:[0.11,0.12,0.14], shiny:70, spec:0.42, group:'env_dresser', meta:cMeta }));
    dresser.push(part(buildBox(22.2, 33.2, 16.32, 2.4, 0.16, 0.08), { color:[0.22,0.68,0.98], emissive:0.9, group:'env_dresser', meta:cMeta }));
    dresser.push(part(buildBox(19.5, 32.55, 16.2, 4.4, 0.95, 2.4), { color:[0.14,0.15,0.18], shiny:48, spec:0.25, group:'env_dresser', meta:cMeta }));

    dresser.push(part(buildCylinder(-26.8, 34.4, 13.5, 2.4, 4.8, 'y', 14), { color:[0.88,0.85,0.79], shiny:30, spec:0.2, group:'env_dresser' }));
    for (let i = 0; i < 5; i++) {
      const a = (i/5)*Math.PI*2;
      dresser.push(part(buildBox(-26.8 + Math.cos(a)*1.3, 38 + (i%2)*0.9, 13.5 + Math.sin(a)*1.2, 1.4, 3.2, 1.4), { color:[0.22,0.44,0.26], shiny:18, spec:0.1, group:'env_dresser' }));
    }

    room.push(part(buildBox(10, -0.5, 45, 210, 1, 110, 4.5, 2.5), { tex:textures.oakFloor, shiny:28, spec:0.16, group:'env_room' }));
    room.push(part(buildBox(10, 48, -1.5, 210, 96, 3, 4.2, 2.1), { tex:textures.plaster, shiny:8, spec:0.03, group:'env_room', cullBehindZ:true }));
    room.push(part(buildBox(-63.5, 48, 45, 3, 96, 110, 2.5, 2.1), { color:[0.97,0.96,0.93], tex:textures.plaster, shiny:8, spec:0.03, group:'env_room', cullBehindX:true }));
    room.push(part(buildBox(10, 2.4, 0.35, 210, 4.8, 0.7), { color:[0.94,0.93,0.90], group:'env_room', cullBehindZ:true }));
    room.push(part(buildBox(-61.65, 2.4, 45, 0.7, 4.8, 110), { color:[0.94,0.93,0.90], group:'env_room', cullBehindX:true }));
    room.push(part(buildBox(85, 59, 0.15, 34, 46, 0.25), { color:[0.82,0.91,0.99], emissive:0.68, group:'env_room', cullBehindZ:true }));
    room.push(part(buildBox(85, 82.8, 0.45, 38, 2.2, 0.9), { color:[0.95,0.94,0.92], group:'env_room', cullBehindZ:true }));
    room.push(part(buildBox(85, 35.2, 0.65, 39, 2.2, 1.3), { color:[0.95,0.94,0.92], group:'env_room', cullBehindZ:true }));
    room.push(part(buildBox(67.1, 59, 0.45, 2.2, 46, 0.9), { color:[0.95,0.94,0.92], group:'env_room', cullBehindZ:true }));
    room.push(part(buildBox(102.9, 59, 0.45, 2.2, 46, 0.9), { color:[0.95,0.94,0.92], group:'env_room', cullBehindZ:true }));
    room.push(part(buildBox(-45, 58, 0.4, 19, 23, 0.8), { tex:textures.oak, group:'env_room', cullBehindZ:true }));
    room.push(part(buildBox(-45, 58, 0.84, 16.8, 20.8, 0.1), { tex:textures.wallArt, emissive:0.08, group:'env_room', cullBehindZ:true }));
    room.push(part(buildBox(0, 0.08, 42, 92, 0.16, 48), { color:[0.76,0.74,0.69], shiny:4, spec:0.02, group:'env_room' }));
    return { dresser: dresser, room: room };
  }

  const designs = {
    dresser: buildDresserDesign(),
    wall: buildWallDesign()
  };
  const envData = buildRoom();

  // =========================================================================
  // 8. ORBIT CAMERA, TOUCH CONTROLS & PART PICKING
  // =========================================================================
  const cam = {
    yaw: 0.46, pitch: 0.16, dist: 92, target: [0, 39, 8],
    goalYaw: 0.46, goalPitch: 0.16, goalDist: 92, goalTarget: [0, 39, 8]
  };

  function resetCameraTarget() {
    const bc = designs[state.design].boxCenter;
    if (!state.showRoom) {
      cam.goalTarget = bc.slice();
      cam.goalDist = 72;
    } else {
      cam.goalTarget = [0, bc[1] - 4, 8];
      cam.goalDist = 94;
    }
  }

  document.querySelectorAll('.cam-btn').forEach(function (b) {
    b.addEventListener('click', function () {
      const bc = designs[state.design].boxCenter;
      const mode = b.dataset.cam;
      if (mode === 'front') {
        cam.goalTarget = state.showRoom ? [0, bc[1] - 3, 8] : bc.slice();
        cam.goalYaw = 0.42; cam.goalPitch = 0.14; cam.goalDist = state.showRoom ? 92 : 70;
      } else if (mode === 'back') {
        cam.goalTarget = bc.slice();
        cam.goalYaw = Math.PI - 0.35; cam.goalPitch = 0.14; cam.goalDist = 70;
      } else if (mode === 'top') {
        cam.goalTarget = [bc[0], bc[1] + 8, bc[2]];
        cam.goalYaw = 0.25; cam.goalPitch = 0.94; cam.goalDist = 66;
      } else if (mode === 'under') {
        if (state.showRoom) { state.showRoom = false; syncControls(); }
        cam.goalTarget = [bc[0], bc[1] - 8, bc[2]];
        cam.goalYaw = 0.42; cam.goalPitch = -0.62; cam.goalDist = 68;
      }
    });
  });

  let dragging = false, lastX = 0, lastY = 0, movedDist = 0, lastPinch = 0;
  const activePtrs = new Map();
  let lastProj = M4.identity(), lastView = M4.identity(), lastItems = [];

  canvas.addEventListener('pointerdown', function (e) {
    canvas.setPointerCapture(e.pointerId);
    activePtrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (activePtrs.size === 1) {
      dragging = true; lastX = e.clientX; lastY = e.clientY; movedDist = 0;
    } else if (activePtrs.size === 2) {
      const pts = Array.from(activePtrs.values());
      lastPinch = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      movedDist = 999;
    }
  });

  canvas.addEventListener('pointermove', function (e) {
    if (!activePtrs.has(e.pointerId)) return;
    activePtrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (activePtrs.size === 2) {
      const pts = Array.from(activePtrs.values());
      const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      if (lastPinch > 0) cam.goalDist = Math.max(30, Math.min(185, cam.goalDist * (lastPinch / dist)));
      lastPinch = dist;
      return;
    }
    if (!dragging) return;
    const dx = e.clientX - lastX, dy = e.clientY - lastY;
    movedDist += Math.hypot(dx, dy);
    lastX = e.clientX; lastY = e.clientY;
    cam.goalYaw -= dx * 0.0085;
    cam.goalPitch = Math.max(-1.38, Math.min(1.38, cam.goalPitch + dy * 0.0085));
  });

  function rayAABB(ro, rd, b) {
    let tmin = -Infinity, tmax = Infinity;
    for (let i = 0; i < 3; i++) {
      if (Math.abs(rd[i]) < 1e-8) { if (ro[i] < b[i] || ro[i] > b[i+3]) return false; }
      else {
        const inv = 1 / rd[i];
        let t1 = (b[i] - ro[i]) * inv, t2 = (b[i+3] - ro[i]) * inv;
        if (t1 > t2) { const tmp = t1; t1 = t2; t2 = tmp; }
        tmin = Math.max(tmin, t1); tmax = Math.min(tmax, t2);
        if (tmin > tmax) return false;
      }
    }
    return tmax >= 0;
  }

  function rayTri(ro, rd, v0, v1, v2) {
    const e1 = [v1[0]-v0[0], v1[1]-v0[1], v1[2]-v0[2]];
    const e2 = [v2[0]-v0[0], v2[1]-v0[1], v2[2]-v0[2]];
    const h = vCross(rd, e2);
    const a = e1[0]*h[0] + e1[1]*h[1] + e1[2]*h[2];
    if (Math.abs(a) < 1e-7) return null;
    const f = 1 / a, s = [ro[0]-v0[0], ro[1]-v0[1], ro[2]-v0[2]];
    const u = f * (s[0]*h[0] + s[1]*h[1] + s[2]*h[2]);
    if (u < 0 || u > 1) return null;
    const q = vCross(s, e1), v = f * (rd[0]*q[0] + rd[1]*q[1] + rd[2]*q[2]);
    if (v < 0 || u + v > 1) return null;
    const t = f * (e2[0]*q[0] + e2[1]*q[1] + e2[2]*q[2]);
    return t > 0.05 ? t : null;
  }

  function pickPart(cx, cy) {
    const rect = canvas.getBoundingClientRect();
    const nx = ((cx - rect.left) / rect.width) * 2 - 1;
    const ny = -(((cy - rect.top) / rect.height) * 2 - 1);
    const invVP = M4.invert(M4.multiply(lastProj, lastView));
    if (!invVP) return;
    const pNear = M4.transformPoint(invVP, [nx, ny, -1]);
    const pFar  = M4.transformPoint(invVP, [nx, ny,  1]);
    const wRo = [pNear[0], pNear[1], pNear[2]];
    const wRd = vNorm([pFar[0]-pNear[0], pFar[1]-pNear[1], pFar[2]-pNear[2]]);
    let bestT = Infinity, bestP = null, bestPt = null;
    for (let k = 0; k < lastItems.length; k++) {
      const it = lastItems[k], p = it.p;
      if (!p.meta) continue;
      const invM = M4.invert(it.mat);
      if (!invM) continue;
      const q0 = M4.transformPoint(invM, wRo);
      const q1 = M4.transformPoint(invM, [wRo[0]+wRd[0]*10, wRo[1]+wRd[1]*10, wRo[2]+wRd[2]*10]);
      const ro = [q0[0], q0[1], q0[2]], rd = vNorm([q1[0]-q0[0], q1[1]-q0[1], q1[2]-q0[2]]);
      if (!rayAABB(ro, rd, p.mesh.bounds)) continue;
      const pos = p.mesh.rawPos, idx = p.mesh.rawIdx;
      for (let i = 0; i < idx.length; i += 3) {
        const a = idx[i]*3, b = idx[i+1]*3, c = idx[i+2]*3;
        const t = rayTri(ro, rd, [pos[a],pos[a+1],pos[a+2]], [pos[b],pos[b+1],pos[b+2]], [pos[c],pos[c+1],pos[c+2]]);
        if (t !== null) {
          const hl = [ro[0]+rd[0]*t, ro[1]+rd[1]*t, ro[2]+rd[2]*t];
          const hw = M4.transformPoint(it.mat, hl);
          const dw = Math.hypot(hw[0]-wRo[0], hw[1]-wRo[1], hw[2]-wRo[2]);
          if (dw < bestT) { bestT = dw; bestP = p; bestPt = hl; }
        }
      }
    }
    if (bestP) {
      state.selectedPart = bestP;
      state.selectedPoint = bestPt;
      document.getElementById('pick-title').textContent = bestP.meta.title;
      document.getElementById('pick-detail').textContent = bestP.meta.detail;
      document.getElementById('pick-card').classList.remove('hidden');
    } else {
      clearPick();
    }
  }

  function endPtr(e) {
    const wasTap = activePtrs.size === 1 && movedDist < 7;
    activePtrs.delete(e.pointerId);
    if (activePtrs.size === 0) dragging = false;
    lastPinch = 0;
    if (wasTap) pickPart(e.clientX, e.clientY);
  }
  canvas.addEventListener('pointerup', endPtr);
  canvas.addEventListener('pointercancel', endPtr);
  canvas.addEventListener('wheel', function (e) {
    e.preventDefault();
    cam.goalDist = Math.max(30, Math.min(185, cam.goalDist * (e.deltaY > 0 ? 1.09 : 0.92)));
  }, { passive: false });

  // =========================================================================
  // 9. RENDER LOOP
  // =========================================================================
  function getFrontMat(d) {
    const t = state.openAnim, e = t * t * (3 - 2 * t);
    if (e < 0.0001) return M4.identity();
    if (state.design === 'dresser') {
      return M4.multiply(M4.translate(-34 * e, -2.5 * e, 14 * e), M4.rotateY(0.32 * e));
    }
    const pv = d.hingePivot;
    return M4.multiply(M4.translate(pv[0],pv[1],pv[2]), M4.multiply(M4.rotateY(-1.31 * e), M4.translate(-pv[0],-pv[1],-pv[2])));
  }

  function drawPart(p, m) {
    const isWood = p.role === 'wood';
    const tex = isWood ? textures[state.finish] : p.tex;
    const shiny = isWood ? (state.finish === 'painted' ? 42 : 18) : p.shiny;
    const spec = isWood ? (state.finish === 'painted' ? 0.25 : 0.08) : p.spec;

    gl.uniformMatrix4fv(sLoc.uModel, false, m);
    gl.uniformMatrix3fv(sLoc.uNormalMat, false, M4.normalMatrix3(m));
    gl.uniform3fv(sLoc.uColor, isWood ? [1,1,1] : p.color);
    gl.uniform1f(sLoc.uAlpha, p.alpha);
    gl.uniform1f(sLoc.uShininess, shiny);
    gl.uniform1f(sLoc.uSpecStrength, spec);
    gl.uniform1f(sLoc.uEmissive, p.emissive);
    gl.uniform1f(sLoc.uGlass, p.glass ? 1 : 0);
    if (tex) {
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.uniform1i(sLoc.uTex, 0); gl.uniform1f(sLoc.uHasTex, 1);
    } else gl.uniform1f(sLoc.uHasTex, 0);

    gl.bindBuffer(gl.ARRAY_BUFFER, p.mesh.posBuf);
    gl.enableVertexAttribArray(sLoc.aPos); gl.vertexAttribPointer(sLoc.aPos, 3, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, p.mesh.normBuf);
    gl.enableVertexAttribArray(sLoc.aNorm); gl.vertexAttribPointer(sLoc.aNorm, 3, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, p.mesh.uvBuf);
    gl.enableVertexAttribArray(sLoc.aUV); gl.vertexAttribPointer(sLoc.aUV, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, p.mesh.idxBuf);
    gl.drawElements(gl.TRIANGLES, p.mesh.idxCount, gl.UNSIGNED_SHORT, 0);
  }

  let prevNow = performance.now();
  function loop(now) {
    requestAnimationFrame(loop);
    if (state.tab !== 'preview') { prevNow = now; return; }
    const dt = Math.min(0.05, Math.max(0, (now - prevNow) / 1000));
    prevNow = now;

    state.openAnim += ((state.openFront ? 1 : 0) - state.openAnim) * Math.min(1, dt * 6.5);
    const damp = Math.min(1, dt * 8.5);
    cam.yaw += (cam.goalYaw - cam.yaw) * damp;
    cam.pitch += (cam.goalPitch - cam.pitch) * damp;
    cam.dist += (cam.goalDist - cam.dist) * damp;
    cam.target[0] += (cam.goalTarget[0] - cam.target[0]) * damp;
    cam.target[1] += (cam.goalTarget[1] - cam.target[1]) * damp;
    cam.target[2] += (cam.goalTarget[2] - cam.target[2]) * damp;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(1, Math.round(canvas.clientWidth * dpr));
    const h = Math.max(1, Math.round(canvas.clientHeight * dpr));
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    gl.viewport(0, 0, canvas.width, canvas.height);

    if (state.showRoom) gl.clearColor(0.84, 0.86, 0.89, 1);
    else gl.clearColor(0.10, 0.13, 0.18, 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST);
    gl.disable(gl.CULL_FACE);

    const proj = M4.perspective(46 * Math.PI / 180, canvas.width / Math.max(1, canvas.height), 1.0, 500.0);
    const eye = [
      cam.target[0] + cam.dist * Math.cos(cam.pitch) * Math.sin(cam.yaw),
      cam.target[1] + cam.dist * Math.sin(cam.pitch),
      cam.target[2] + cam.dist * Math.cos(cam.pitch) * Math.cos(cam.yaw)
    ];
    const view = M4.lookAt(eye, cam.target, [0, 1, 0]);
    lastProj = proj; lastView = view;

    const d = designs[state.design];
    const fMat = getFrontMat(d), idMat = M4.identity();
    const rendered = [];
    for (let i = 0; i < d.parts.length; i++) {
      const p = d.parts[i];
      if (p.group === 'env_dresser' && !state.showRoom) continue;
      rendered.push({ p: p, mat: p.group === 'front' ? fMat : idMat });
    }
    if (state.showRoom) {
      for (let i = 0; i < envData.dresser.length; i++) rendered.push({ p: envData.dresser[i], mat: idMat });
      for (let i = 0; i < envData.room.length; i++) {
        const p = envData.room[i];
        if (p.cullBehindZ && eye[2] < 0) continue;
        if (p.cullBehindX && eye[0] < -61) continue;
        rendered.push({ p: p, mat: idMat });
      }
    }
    lastItems = rendered;

    gl.useProgram(surfProg);
    gl.uniformMatrix4fv(sLoc.uProj, false, proj);
    gl.uniformMatrix4fv(sLoc.uView, false, view);
    gl.uniform3fv(sLoc.uEyePos, eye);

    gl.disable(gl.BLEND); gl.depthMask(true);
    for (let i = 0; i < rendered.length; i++) if (!rendered[i].p.glass) drawPart(rendered[i].p, rendered[i].mat);

    gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
    for (let i = 0; i < rendered.length; i++) if (rendered[i].p.glass) drawPart(rendered[i].p, rendered[i].mat);
    gl.depthMask(true); gl.disable(gl.BLEND);

    // Highlight tapped part
    const pin = document.getElementById('pick-pin');
    const sel = state.selectedPart ? rendered.find(function (x) { return x.p === state.selectedPart; }) : null;
    if (sel) {
      gl.useProgram(lineProg);
      gl.uniformMatrix4fv(lLoc.uProj, false, proj);
      gl.uniformMatrix4fv(lLoc.uView, false, view);
      gl.uniformMatrix4fv(lLoc.uModel, false, sel.mat);
      gl.uniform3fv(lLoc.uColor, [0.22, 0.82, 0.99]);
      gl.uniform1f(lLoc.uAlpha, 0.95);
      gl.disable(gl.DEPTH_TEST);
      gl.bindBuffer(gl.ARRAY_BUFFER, sel.p.mesh.posBuf);
      gl.enableVertexAttribArray(lLoc.aPos); gl.vertexAttribPointer(lLoc.aPos, 3, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, sel.p.mesh.wireBuf);
      gl.drawElements(gl.LINES, sel.p.mesh.wireCount, gl.UNSIGNED_SHORT, 0);
      gl.enable(gl.DEPTH_TEST);

      if (state.selectedPoint) {
        const wp = M4.transformPoint(sel.mat, state.selectedPoint);
        const ndc = M4.transformPoint(M4.multiply(proj, view), [wp[0], wp[1], wp[2]]);
        if (ndc[3] > 0 && Math.abs(ndc[0]) <= 1.05 && Math.abs(ndc[1]) <= 1.05) {
          pin.classList.remove('hidden');
          pin.style.left = ((ndc[0] * 0.5 + 0.5) * canvas.clientWidth) + 'px';
          pin.style.top  = ((-ndc[1] * 0.5 + 0.5) * canvas.clientHeight) + 'px';
        } else pin.classList.add('hidden');
      }
    } else {
      pin.classList.add('hidden');
    }
  }

  requestAnimationFrame(loop);
})();
