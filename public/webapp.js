/**
 * Third Dimension Tek — Big-Button Accessible Web App (/app) Controller
 */
document.addEventListener('DOMContentLoaded', () => {
  const views = {
    home: document.getElementById('viewHome'),
    status: document.getElementById('viewStatus'),
    info: document.getElementById('viewInfo'),
    chat: document.getElementById('viewChat'),
    request: document.getElementById('viewRequest')
  };

  function escHtml(s) {
    return String(s ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // ------------------------------------------------------------------------
  // 1. TAB NAVIGATION
  // ------------------------------------------------------------------------
  function showTab(name) {
    Object.entries(views).forEach(([k, el]) => {
      if (!el) return;
      el.toggleAttribute('hidden', k !== name);
      el.classList.toggle('active', k === name);
    });
    document.querySelectorAll('.pwa-nav-item[data-go-tab]').forEach((b) => {
      b.classList.toggle('active', b.dataset.goTab === name);
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  document.querySelectorAll('[data-go-tab]').forEach((btn) => {
    btn.addEventListener('click', () => showTab(btn.dataset.goTab));
  });

  // ------------------------------------------------------------------------
  // 2. TOP BAR TEXT SIZE & HIGH CONTRAST SYNC
  // ------------------------------------------------------------------------
  function syncSizeButtons() {
    const prefs = window.TDT_A11Y ? window.TDT_A11Y.get() : { size: 'normal', hc: false };
    document.querySelectorAll('[data-pwa-size]').forEach((b) => {
      b.classList.toggle('active', b.dataset.pwaSize === prefs.size);
    });
    const hcBtn = document.getElementById('pwaHcToggle');
    if (hcBtn) {
      hcBtn.classList.toggle('active', prefs.hc);
      hcBtn.textContent = prefs.hc ? 'High Contrast: ON' : 'High Contrast';
    }
  }

  document.querySelectorAll('[data-pwa-size]').forEach((b) => {
    b.addEventListener('click', () => {
      if (window.TDT_A11Y) window.TDT_A11Y.setSize(b.dataset.pwaSize);
      syncSizeButtons();
    });
  });

  const hcToggle = document.getElementById('pwaHcToggle');
  if (hcToggle) {
    hcToggle.addEventListener('click', () => {
      if (!window.TDT_A11Y) return;
      const cur = window.TDT_A11Y.get();
      window.TDT_A11Y.setHighContrast(!cur.hc);
      syncSizeButtons();
    });
  }
  syncSizeButtons();

  // ------------------------------------------------------------------------
  // 3. INSTALL APP (PWA beforeinstallprompt)
  // ------------------------------------------------------------------------
  let deferredInstall = null;
  const installBtn = document.getElementById('pwaInstallBtn');
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredInstall = e;
    if (installBtn) installBtn.removeAttribute('hidden');
  });
  if (installBtn) {
    installBtn.addEventListener('click', async () => {
      if (!deferredInstall) return;
      deferredInstall.prompt();
      await deferredInstall.userChoice.catch(() => {});
      deferredInstall = null;
      installBtn.setAttribute('hidden', '');
    });
  }

  // Dismissible iOS Safari "Add to Home Screen" tip
  const iosTip = document.getElementById('pwaIosTip');
  const iosClose = document.getElementById('pwaIosClose');
  const isIos = /iphone|ipad|ipod/i.test(navigator.userAgent);
  const isStandalone = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  let iosDismissed = false;
  try { iosDismissed = localStorage.getItem('tdt_ios_tip_dismissed') === '1'; } catch {}
  if (iosTip && isIos && !isStandalone && !iosDismissed) {
    iosTip.removeAttribute('hidden');
  }
  if (iosClose && iosTip) {
    iosClose.addEventListener('click', () => {
      iosTip.setAttribute('hidden', '');
      try { localStorage.setItem('tdt_ios_tip_dismissed', '1'); } catch {}
    });
  }

  // ------------------------------------------------------------------------
  // 3B. READ ALOUD (SPEECH SYNTHESIS) & VOICE-TO-TEXT (SPEECH RECOGNITION)
  // ------------------------------------------------------------------------
  const canSpeak = 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';
  function speakText(text) {
    if (!canSpeak || !text) return;
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(String(text));
      utter.lang = 'en-CA';
      utter.rate = 0.96;
      window.speechSynthesis.speak(utter);
    } catch { /* ignore speech synthesis errors */ }
  }

  const initSpeakBtn = document.getElementById('pwaInitialSpeakBtn');
  if (initSpeakBtn) {
    if (!canSpeak) {
      initSpeakBtn.setAttribute('hidden', '');
    } else {
      initSpeakBtn.addEventListener('click', () => {
        speakText("Hi there! Tell me what's giving you trouble today — Wi-Fi, cameras, a game console, an appliance board, or a website — and I'll help point you in the right direction!");
      });
    }
  }

  const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
  function wireMicButton(btnId, targetInputId, appendMode = false) {
    const btn = document.getElementById(btnId);
    const inp = document.getElementById(targetInputId);
    if (!btn || !inp || !SpeechRec) return;

    btn.removeAttribute('hidden');
    let rec = null;
    let listening = false;
    const idleHtml = btn.innerHTML;

    btn.addEventListener('click', () => {
      if (listening && rec) {
        try { rec.stop(); } catch {}
        return;
      }
      rec = new SpeechRec();
      rec.lang = 'en-CA';
      rec.interimResults = false;
      rec.maxAlternatives = 1;

      rec.onstart = () => {
        listening = true;
        btn.classList.add('listening');
        btn.textContent = appendMode ? 'Listening...' : '●';
      };
      rec.onresult = (event) => {
        const transcript = event.results?.[0]?.[0]?.transcript || '';
        if (!transcript) return;
        if (appendMode && inp.value.trim()) {
          inp.value = `${inp.value.trim()} ${transcript}`;
        } else {
          inp.value = transcript;
        }
        inp.focus();
      };
      rec.onerror = () => {};
      rec.onend = () => {
        listening = false;
        btn.classList.remove('listening');
        btn.innerHTML = idleHtml;
      };
      try { rec.start(); } catch {}
    });
  }

  wireMicButton('pwaChatMicBtn', 'pwaChatInput', false);
  wireMicButton('pwaReqMicBtn', 'pwaDetails', true);

  // ------------------------------------------------------------------------
  // 4. LARGE-PRINT LIVE TEK-BOT CHAT
  // ------------------------------------------------------------------------
  const chatBox = document.getElementById('pwaChatBox');
  const chatForm = document.getElementById('pwaChatForm');
  const chatInput = document.getElementById('pwaChatInput');
  const chatSendBtn = document.getElementById('pwaChatSendBtn');
  const quickChips = document.getElementById('pwaQuickChips');

  const chatHistory = [];
  let chatSessionId = `app_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  let lastStaffMsgId = 0;
  let humanLive = false;

  function appendChatMsg(role, sender, text, allowSpeak = false) {
    const div = document.createElement('div');
    div.className = `pwa-msg ${role === 'user' ? 'pwa-msg-user' : 'pwa-msg-bot'}`;
    const strong = document.createElement('strong');
    strong.textContent = `${sender}: `;
    div.appendChild(strong);
    div.appendChild(document.createTextNode(text));
    if (allowSpeak && canSpeak && text && text !== 'Thinking...') {
      const actions = document.createElement('div');
      actions.className = 'pwa-msg-actions';
      const sBtn = document.createElement('button');
      sBtn.type = 'button';
      sBtn.className = 'pwa-speak-btn';
      sBtn.textContent = '🔊 Read Aloud';
      sBtn.addEventListener('click', () => speakText(text));
      actions.appendChild(sBtn);
      div.appendChild(actions);
    }
    chatBox.appendChild(div);
    chatBox.scrollTop = chatBox.scrollHeight;
    return div;
  }

  async function sendChat(text) {
    const clean = String(text || '').trim();
    if (!clean) return;
    appendChatMsg('user', 'You', clean);
    chatHistory.push({ role: 'user', content: clean });

    const typing = appendChatMsg('bot', 'TEK-BOT', 'Thinking...');
    chatSendBtn.disabled = true;

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: chatHistory.slice(-8),
          pageSource: 'Quick Help Web App (/app)',
          sessionId: chatSessionId
        })
      });
      const data = await res.json().catch(() => ({}));
      typing.remove();

      if (data.humanTakeover) {
        humanLive = true;
        if (quickChips) quickChips.setAttribute('hidden', '');
        return;
      }

      const reply = data.reply || 'Thanks for your note! Tap "Send This Chat to a Real 3DT Specialist" below or call (226) 884-8673.';
      appendChatMsg('bot', 'TEK-BOT', reply, true);
      chatHistory.push({ role: 'assistant', content: reply });
    } catch {
      typing.remove();
      appendChatMsg('bot', 'TEK-BOT', 'I had trouble connecting right now — please tap Call (226) 884-8673 or use the Quick Request tab!', true);
    } finally {
      chatSendBtn.disabled = false;
    }
  }

  if (chatForm) {
    chatForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const val = chatInput.value.trim();
      if (!val) return;
      chatInput.value = '';
      sendChat(val);
    });
  }

  document.querySelectorAll('[data-pwa-prompt]').forEach((b) => {
    b.addEventListener('click', () => sendChat(b.dataset.pwaPrompt));
  });

  // Poll for live human takeover messages
  setInterval(async () => {
    if (!chatHistory.length || views.chat.hasAttribute('hidden')) return;
    try {
      const res = await fetch(`/api/chat/poll?sid=${encodeURIComponent(chatSessionId)}&after=${lastStaffMsgId}`);
      const data = await res.json().catch(() => ({}));
      if (data.mode === 'human') {
        humanLive = true;
        if (quickChips) quickChips.setAttribute('hidden', '');
      }
      if (Array.isArray(data.messages)) {
        data.messages.forEach((m) => {
          if (m.id > lastStaffMsgId) {
            lastStaffMsgId = m.id;
            appendChatMsg('bot', m.sender_name || '3DT Specialist', m.body, true);
          }
        });
      }
    } catch { /* ignore poll errors */ }
  }, 4000);

  document.getElementById('pwaChatToReqBtn')?.addEventListener('click', () => {
    const detailsEl = document.getElementById('pwaDetails');
    if (detailsEl && chatHistory.length) {
      detailsEl.value = chatHistory
        .map((m) => `${m.role === 'user' ? 'Me' : 'TEK-BOT'}: ${m.content}`)
        .join('\n');
    }
    showTab('request');
  });

  // ------------------------------------------------------------------------
  // 5. ULTRA-SIMPLE 3-FIELD HELP REQUEST FORM
  // ------------------------------------------------------------------------
  const reqForm = document.getElementById('pwaReqForm');
  const reqStatus = document.getElementById('pwaReqStatus');
  const reqSubmitBtn = document.getElementById('pwaReqSubmitBtn');
  const photoInput = document.getElementById('pwaPhotos');
  const photoFeedback = document.getElementById('pwaPhotoFeedback');
  const rememberBox = document.getElementById('pwaRememberContact');
  const LS_SAVED_CONTACT = 'tdt_app_saved_contact';

  function loadSavedContact() {
    try {
      const raw = localStorage.getItem(LS_SAVED_CONTACT);
      if (!raw) return;
      const saved = JSON.parse(raw);
      if (saved?.name) document.getElementById('pwaName').value = saved.name;
      if (saved?.contact) document.getElementById('pwaContact').value = saved.contact;
      if (rememberBox && (saved?.name || saved?.contact)) rememberBox.checked = true;
    } catch { /* ignore invalid storage */ }
  }
  loadSavedContact();

  if (photoInput && photoFeedback) {
    photoInput.addEventListener('change', () => {
      const files = Array.from(photoInput.files || []);
      if (!files.length) { photoFeedback.textContent = ''; return; }
      if (files.length > 4) { photoFeedback.textContent = 'Please select up to 4 photos.'; photoInput.value = ''; return; }
      const big = files.find((f) => f.size > 5 * 1024 * 1024);
      if (big) { photoFeedback.textContent = `"${big.name}" is larger than 5 MB.`; photoInput.value = ''; return; }
      photoFeedback.textContent = `${files.length} photo(s) attached and ready!`;
    });
  }

  function showReqStatus(type, html) {
    reqStatus.className = `form-status ${type}`;
    reqStatus.innerHTML = html;
    reqStatus.removeAttribute('hidden');
  }

  if (reqForm) {
    reqForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      reqStatus.setAttribute('hidden', '');

      const hpVal = document.getElementById('pwaHp')?.value.trim() || '';
      if (hpVal !== '') {
        showReqStatus('success', 'Thank you — your request has been received.');
        reqForm.reset();
        return;
      }

      const fullName = document.getElementById('pwaName').value.trim();
      const contact = document.getElementById('pwaContact').value.trim();
      const details = document.getElementById('pwaDetails').value.trim();

      if (!fullName || !contact || !details) {
        showReqStatus('error', 'Please fill in your name, phone number or email, and what you need help with.');
        return;
      }

      const looksEmail = contact.includes('@');
      const formData = new FormData();
      formData.append('source', 'Quick Help Web App');
      formData.append('division', 'General / Other');
      formData.append('full_name', fullName);
      formData.append('phone', looksEmail ? '' : contact);
      formData.append('email', looksEmail ? contact : 'callback-only@thirddimensiontek.ca');
      formData.append('reply_method', looksEmail ? 'Email' : 'Phone Call');
      formData.append('details', details);
      formData.append('website_hp', hpVal);
      const tsToken = window.TDT_TURNSTILE ? window.TDT_TURNSTILE.getToken('appTurnstile') : '';
      if (tsToken) formData.append('cf-turnstile-response', tsToken);

      const files = photoInput && photoInput.files ? Array.from(photoInput.files) : [];
      files.forEach((f) => formData.append('photos', f, f.name));

      reqSubmitBtn.disabled = true;
      reqSubmitBtn.textContent = 'Sending Request...';

      try {
        const res = await fetch('/api/intake', { method: 'POST', body: formData });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data.ok) throw new Error(data.error || 'Could not send right now.');

        const ticketNote = data.ticketId ? ` (Ticket <strong>${escHtml(data.ticketId)}</strong>)` : '';
        showReqStatus(
          'success',
          `<strong>Request Sent${ticketNote}!</strong> A real Third Dimension Tek specialist will follow up with you soon. Need urgent help? Call <strong>(226) 884-8673</strong>.`
        );
        if (rememberBox?.checked) {
          try { localStorage.setItem(LS_SAVED_CONTACT, JSON.stringify({ name: fullName, contact })); } catch {}
        } else {
          try { localStorage.removeItem(LS_SAVED_CONTACT); } catch {}
        }
        reqForm.reset();
        if (rememberBox?.checked) loadSavedContact();
        if (photoFeedback) photoFeedback.textContent = '';
      } catch (err) {
        showReqStatus('error', `Could not send automatically (${escHtml(err.message)}). Please call <strong>(226) 884-8673</strong> directly.`);
      } finally {
        if (window.TDT_TURNSTILE) window.TDT_TURNSTILE.reset('appTurnstile');
        reqSubmitBtn.disabled = false;
        reqSubmitBtn.textContent = 'Send My Request Now →';
      }
    });
  }

  // ------------------------------------------------------------------------
  // 6. REPAIR / TICKET STATUS TRACKER + 1-TAP PAY LINK
  // ------------------------------------------------------------------------
  const statusForm = document.getElementById('pwaStatusForm');
  const stTicketNum = document.getElementById('stTicketNum');
  const stVerify = document.getElementById('stVerify');
  const stSubmitBtn = document.getElementById('stSubmitBtn');
  const stError = document.getElementById('stError');
  const stResultHost = document.getElementById('stResultHost');

  function formatMoneyCad(val, currency = 'CAD') {
    const n = Number(val) || 0;
    return `$${n.toFixed(2)} ${escHtml(currency || 'CAD')}`;
  }

  function formatLocalTime(raw) {
    if (!raw) return '';
    const iso = String(raw).includes('T') ? String(raw) : `${String(raw).replace(' ', 'T')}Z`;
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return String(raw);
    return d.toLocaleString('en-CA', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit'
    });
  }

  function statusStepIndex(status) {
    const s = String(status || '').toLowerCase();
    if (s === 'completed' || s === 'closed') return 3;
    if (s === 'ready') return 2;
    if (s === 'in progress' || s === 'waiting on parts' || s === 'waiting on customer') return 1;
    return 0;
  }

  function statusToneClass(status) {
    const s = String(status || '').toLowerCase();
    if (s === 'ready' || s === 'completed' || s === 'closed') return 'tone-green';
    if (s === 'waiting on parts' || s === 'waiting on customer') return 'tone-amber';
    return '';
  }

  function safeOpsPayUrl(raw) {
    try {
      const u = new URL(String(raw || ''));
      if (u.protocol === 'https:' && u.hostname === 'ops.thirddimensiontek.ca' && u.pathname === '/pay.html') {
        return u.href;
      }
      return '';
    } catch {
      return '';
    }
  }

  function renderStatusResult(ticket, invoice) {
    const steps = ['Received', 'In Review / Bench', 'Ready', 'Completed'];
    const activeIdx = statusStepIndex(ticket.status);
    const toneClass = statusToneClass(ticket.status);

    const stepperHtml = steps.map((label, idx) => {
      const cls = idx < activeIdx ? 'done' : (idx === activeIdx ? 'current' : '');
      const marker = idx < activeIdx ? '✓' : String(idx + 1);
      return `<div class="pwa-step ${cls}"><div class="pwa-step-dot" aria-hidden="true">${marker}</div><div class="pwa-step-label">${escHtml(label)}</div></div>`;
    }).join('');

    let invoiceHtml = '';
    if (invoice) {
      const cur = invoice.currency || 'CAD';
      const safeUrl = safeOpsPayUrl(invoice.pay_url);
      const balanceDue = Number(invoice.balance_due || 0);
      const depositAmt = Number(invoice.deposit_amount || 0);
      const depositRem = Number(invoice.deposit_remaining || 0);
      const dueNow = Number(invoice.due_now || 0);
      const isDepositDue = Boolean(invoice.is_deposit_due);
      const depositPaid = depositAmt > 0 && depositRem === 0;

      let badgeHtml = `<span class="pwa-status-badge">${escHtml(invoice.status || 'Open')}</span>`;
      if (balanceDue <= 0) {
        badgeHtml = '<span class="pwa-status-badge tone-green">Paid in Full ✓</span>';
      } else if (depositPaid) {
        badgeHtml = '<span class="pwa-status-badge tone-green">Deposit Paid ✓</span>';
      } else if (isDepositDue) {
        badgeHtml = '<span class="pwa-status-badge tone-amber">Deposit Due</span>';
      }

      let ctaHtml = '';
      if (safeUrl) {
        if (balanceDue > 0) {
          const btnLabel = isDepositDue
            ? `💳 Pay Deposit (${formatMoneyCad(dueNow, cur)}) →`
            : `💳 Pay Balance (${formatMoneyCad(balanceDue, cur)}) →`;
          ctaHtml = `<a class="pwa-pay-cta" href="${escHtml(safeUrl)}" target="_blank" rel="noopener">${btnLabel}</a>`;
        } else {
          ctaHtml = `<a class="pwa-pay-cta cta-view" href="${escHtml(safeUrl)}" target="_blank" rel="noopener">View Paid Invoice &rarr;</a>`;
        }
      }

      invoiceHtml = `
        <div class="pwa-invoice-box">
          <div class="pwa-invoice-head">
            <strong style="font-size:1.05rem;">Invoice ${escHtml(invoice.invoice_number)}</strong>
            ${badgeHtml}
          </div>
          <div class="pwa-invoice-rows">
            <div class="pwa-invoice-row"><span>Total</span><strong>${formatMoneyCad(invoice.total_amount, cur)}</strong></div>
            <div class="pwa-invoice-row"><span>Paid So Far</span><strong>${formatMoneyCad(invoice.amount_paid, cur)}</strong></div>
            ${depositAmt > 0 ? `<div class="pwa-invoice-row"><span>Deposit Amount</span><strong>${formatMoneyCad(depositAmt, cur)}</strong></div>` : ''}
            <div class="pwa-invoice-row"><span>Balance Remaining</span><strong>${formatMoneyCad(balanceDue, cur)}</strong></div>
          </div>
          ${ctaHtml}
        </div>
      `;
    }

    stResultHost.innerHTML = `
      <div class="pwa-status-card">
        <div class="pwa-status-top">
          <div>
            <div class="pwa-ticket-num">TICKET #${escHtml(ticket.ticket_number)}</div>
            <div class="pwa-status-subject">${escHtml(ticket.subject || 'Service Request')}</div>
          </div>
          <span class="pwa-status-badge ${toneClass}">${escHtml(ticket.status || 'New')}</span>
        </div>

        <div class="pwa-stepper" role="list" aria-label="Ticket progress">
          ${stepperHtml}
        </div>

        <div class="pwa-status-meta">
          <div><strong>Hi ${escHtml(ticket.first_name || 'there')}!</strong> Here is the latest update on your request.</div>
          <div><strong>Division:</strong> ${escHtml(ticket.division || 'Third Dimension Tek')}</div>
          ${ticket.device_info ? `<div><strong>Device / Item:</strong> ${escHtml(ticket.device_info)}</div>` : ''}
          <div><strong>Last Updated:</strong> ${escHtml(formatLocalTime(ticket.updated_at || ticket.created_at))}</div>
        </div>

        ${invoiceHtml}

        <div style="font-size:0.9rem;color:var(--text-muted);text-align:center;">
          Questions about your ticket? Call <a href="tel:+12268848673" style="color:var(--cyan);font-weight:700;text-decoration:underline;">(226) 884-8673</a>.
        </div>
      </div>
    `;
  }

  if (statusForm) {
    statusForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (stError) stError.setAttribute('hidden', '');
      if (stResultHost) stResultHost.innerHTML = '';

      const ticketNumber = stTicketNum ? stTicketNum.value.trim().toUpperCase() : '';
      const verify = stVerify ? stVerify.value.trim() : '';

      if (!ticketNumber || !verify) {
        if (stError) {
          stError.className = 'form-status error';
          stError.textContent = 'Please enter both your ticket # (e.g., 3DT-0012) and the last 4 digits of your phone number or email.';
          stError.removeAttribute('hidden');
        }
        return;
      }

      stSubmitBtn.disabled = true;
      stSubmitBtn.textContent = 'Checking Status...';

      try {
        const res = await fetch('/api/ticket-status', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ticket_number: ticketNumber, verify })
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data.ok || !data.ticket) {
          throw new Error(data.error || 'No matching ticket found. Double-check your ticket # and last 4 phone digits (or email).');
        }
        renderStatusResult(data.ticket, data.invoice || null);
      } catch (err) {
        if (stError) {
          stError.className = 'form-status error';
          stError.textContent = err.message || 'Could not look up ticket status right now.';
          stError.removeAttribute('hidden');
        }
      } finally {
        stSubmitBtn.disabled = false;
        stSubmitBtn.textContent = 'Check Status →';
      }
    });
  }

  // ------------------------------------------------------------------------
  // 7. SIMPLE PRICES (CAD) + STATIC-SAFE PACKING CHECKLIST
  // ------------------------------------------------------------------------
  const infoPricesPanel = document.getElementById('infoPricesPanel');
  const infoPackPanel = document.getElementById('infoPackPanel');
  document.querySelectorAll('[data-info-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.infoTab;
      document.querySelectorAll('[data-info-tab]').forEach((b) => {
        const active = b.dataset.infoTab === target;
        b.classList.toggle('active', active);
        b.setAttribute('aria-selected', active ? 'true' : 'false');
      });
      if (infoPricesPanel) infoPricesPanel.toggleAttribute('hidden', target !== 'prices');
      if (infoPackPanel) infoPackPanel.toggleAttribute('hidden', target !== 'packing');
    });
  });

  const LS_PACK_CHECKS = 'tdt_app_pack_checks';
  const packBoxes = Array.from(document.querySelectorAll('[data-pack-step]'));
  const packProgressBadge = document.getElementById('packProgressBadge');
  const packResetBtn = document.getElementById('packResetBtn');

  function updatePackProgress() {
    let done = 0;
    const saved = {};
    packBoxes.forEach((cb) => {
      const isChecked = Boolean(cb.checked);
      if (isChecked) {
        done++;
        saved[cb.dataset.packStep] = true;
      }
      cb.closest('.pwa-check-item')?.classList.toggle('checked', isChecked);
    });
    if (packProgressBadge) {
      const allDone = packBoxes.length > 0 && done === packBoxes.length;
      packProgressBadge.textContent = allDone
        ? `${done} / ${packBoxes.length} — Ready to Ship! ✓`
        : `${done} / ${packBoxes.length} steps ready`;
      packProgressBadge.classList.toggle('tone-green', allDone);
    }
    try { localStorage.setItem(LS_PACK_CHECKS, JSON.stringify(saved)); } catch {}
  }

  if (packBoxes.length) {
    try {
      const raw = localStorage.getItem(LS_PACK_CHECKS);
      const saved = raw ? JSON.parse(raw) : {};
      packBoxes.forEach((cb) => {
        if (saved && saved[cb.dataset.packStep]) cb.checked = true;
      });
    } catch { /* ignore invalid storage */ }
    updatePackProgress();
    packBoxes.forEach((cb) => cb.addEventListener('change', updatePackProgress));
  }

  if (packResetBtn) {
    packResetBtn.addEventListener('click', () => {
      packBoxes.forEach((cb) => { cb.checked = false; });
      updatePackProgress();
    });
  }
});
